import test from "node:test";
import assert from "node:assert/strict";
import {
  createLeaseTask, claimTaskLease, assertActiveTaskLease, heartbeatTaskLease,
  expireTaskLease, completeLeasedTask, failLeasedTask, checkpointLeasedTask, cancelTask
} from "./job-lease.ts";

const t0 = "2026-12-19T00:00:00.000Z";
const t1 = "2026-12-19T00:00:05.000Z";
const t2 = "2026-12-19T00:00:11.000Z";
const t3 = "2026-12-19T00:00:17.000Z";

test("creates a versioned queued task without changing the legacy v1 workflow", () => {
  const state = createLeaseTask("render", 3, t0);
  assert.equal(state.version, 1);
  assert.equal(state.status, "queued");
  assert.equal(state.fencingGeneration, 0);
  assert.equal(state.lease, null);
});

test("claims once and rejects a competing unexpired claim", () => {
  const initial = createLeaseTask("render", 3, t0);
  const first = claimTaskLease(initial, "worker-a", "lease-id-0001", t0, 10_000, true);
  assert.equal(first.lease?.generation, 1);
  const competing = claimTaskLease(first.state, "worker-b", "lease-id-0002", t1, 10_000, true);
  assert.equal(competing.lease, null);
  assert.equal(competing.state, first.state);
});

test("rejects unauthorized and malformed claims", () => {
  const initial = createLeaseTask("render", 3, t0);
  assert.throws(() => claimTaskLease(initial, "worker-a", "lease-id-0001", t0, 10_000, false), /otorisasi/);
  assert.throws(() => claimTaskLease(initial, "worker a", "lease-id-0001", t0, 10_000, true), /Worker ID/);
  assert.throws(() => claimTaskLease(initial, "worker-a", "x", t0, 10_000, true), /Lease ID/);
  assert.throws(() => claimTaskLease(initial, "worker-a", "lease-id-0001", t0, 999, true), /Durasi lease/);
});

test("heartbeat extends an active lease and rejects an expired lease", () => {
  const claim = claimTaskLease(createLeaseTask("render", 3, t0), "worker-a", "lease-id-0001", t0, 10_000, true);
  const renewed = heartbeatTaskLease(claim.state, "worker-a", "lease-id-0001", 1, t1, 10_000, true);
  assert.equal(renewed.lease?.expiresAt, "2026-12-19T00:00:15.000Z");
  assert.throws(() => heartbeatTaskLease(claim.state, "worker-a", "lease-id-0001", 1, t2, 10_000, true), /stale ditolak/);
});

test("expired lease can be reclaimed with a higher fencing generation", () => {
  const first = claimTaskLease(createLeaseTask("render", 3, t0), "worker-a", "lease-id-0001", t0, 10_000, true);
  const expired = expireTaskLease(first.state, t2);
  assert.equal(expired.status, "queued");
  assert.equal(expired.lease, null);
  const second = claimTaskLease(expired, "worker-b", "lease-id-0002", t2, 10_000, true);
  assert.equal(second.lease?.generation, 2);
  assert.equal(second.state.attempt, 2);
});

test("fencing rejects an old worker after a newer worker reclaims", () => {
  const first = claimTaskLease(createLeaseTask("render", 3, t0), "worker-a", "lease-id-0001", t0, 10_000, true);
  const second = claimTaskLease(expireTaskLease(first.state, t2), "worker-b", "lease-id-0002", t2, 10_000, true);
  assert.throws(() => assertActiveTaskLease(second.state, "worker-a", "lease-id-0001", 1, t2, true), /stale ditolak/);
  assert.throws(() => completeLeasedTask(second.state, "worker-a", "lease-id-0001", 1, { asset: "old" }, t2, true), /stale ditolak/);
  assert.equal(completeLeasedTask(second.state, "worker-b", "lease-id-0002", 2, { asset: "new" }, t2, true).status, "completed");
});

test("expiry enforces the attempt ceiling", () => {
  let state = createLeaseTask("render", 1, t0);
  state = claimTaskLease(state, "worker-a", "lease-id-0001", t0, 10_000, true).state;
  const expired = expireTaskLease(state, t2);
  assert.equal(expired.status, "failed");
  assert.equal(expired.lease, null);
});

test("terminal tasks cannot be reclaimed and malformed timestamps fail closed", () => {
  const state = createLeaseTask("render", 1, t0);
  const completed = { ...state, status: "completed" };
  assert.equal(claimTaskLease(completed, "worker-a", "lease-id-0001", t0, 10_000, true).lease, null);
  assert.throws(() => claimTaskLease(state, "worker-a", "lease-id-0001", "not-a-date", 10_000, true), /timestamp/);
});

test("lease holder identity is required for heartbeat and completion",()=>{
 const claim=claimTaskLease(createLeaseTask("render",3,t0),"worker-a","lease-id-0001",t0,10000,true);
 assert.throws(()=>assertActiveTaskLease(claim.state,"worker-b","lease-id-0001",1,t1,true),/identitas worker tidak cocok/);
 assert.throws(()=>heartbeatTaskLease(claim.state,"worker-b","lease-id-0001",1,t1,10000,true),/identitas worker tidak cocok/);
 assert.throws(()=>completeLeasedTask(claim.state,"worker-b","lease-id-0001",1,{asset:"spoofed"},t1,true),/identitas worker tidak cocok/);
 assert.equal(completeLeasedTask(claim.state,"worker-a","lease-id-0001",1,{asset:"valid"},t1,true).status,"completed");
});

test("checkpoint writes require the active lease holder and generation", () => {
  const claim = claimTaskLease(createLeaseTask("render", 3, t0), "worker-a", "lease-id-0001", t0, 10_000, true);
  const checkpointed = checkpointLeasedTask(claim.state, "worker-a", "lease-id-0001", 1, { cueIndex: 2 }, t1, true);
  assert.deepEqual(checkpointed.checkpoint, { cueIndex: 2 });
  assert.throws(() => checkpointLeasedTask(checkpointed, "worker-b", "lease-id-0001", 1, { cueIndex: 3 }, t2, true), /identitas worker tidak cocok/);
  assert.throws(() => checkpointLeasedTask(checkpointed, "worker-a", "lease-id-0001", 2, { cueIndex: 3 }, t2, true), /stale ditolak/);
});

test("cancellation fences off an active worker and cannot be reclaimed", () => {
  const claim = claimTaskLease(createLeaseTask("render", 3, t0), "worker-a", "lease-id-0001", t0, 10_000, true);
  assert.throws(() => cancelTask(claim.state, t1, false), /tidak memiliki otorisasi/);
  const cancelled = cancelTask(claim.state, t1, true);
  assert.equal(cancelled.status, "cancelled");
  assert.equal(cancelled.lease, null);
  assert.equal(claimTaskLease(cancelled, "worker-b", "lease-id-0002", t2, 10_000, true).lease, null);
  assert.throws(() => completeLeasedTask(cancelled, "worker-a", "lease-id-0001", 1, { asset: "late" }, t2, true), /stale ditolak/);
});

test("completed task rejects duplicate completion attempts", () => {
  const claim = claimTaskLease(createLeaseTask("render", 3, t0), "worker-a", "lease-id-0001", t0, 10_000, true);
  const completed = completeLeasedTask(claim.state, "worker-a", "lease-id-0001", 1, { asset: "final" }, t1, true);
  assert.equal(completed.status, "completed");
  assert.throws(() => completeLeasedTask(completed, "worker-a", "lease-id-0001", 1, { asset: "duplicate" }, t2, true), /stale ditolak/);
});


test("worker failure releases the lease for bounded retry and dead-letters at the attempt ceiling", () => {
  const first = claimTaskLease(createLeaseTask("render", 2, t0), "worker-a", "lease-id-0001", t0, 10_000, true)
  const retry = failLeasedTask(first.state, "worker-a", "lease-id-0001", 1, "temporary render fault", true, t1, true)
  assert.equal(retry.status, "queued")
  assert.equal(retry.lease, null)
  assert.equal(retry.attempt, 1)
  assert.equal(retry.error, "temporary render fault")
  const second = claimTaskLease(retry, "worker-b", "lease-id-0002", t1, 10_000, true)
  const failed = failLeasedTask(second.state, "worker-b", "lease-id-0002", 2, "retry ceiling reached", true, t2, true)
  assert.equal(failed.status, "failed")
  assert.equal(failed.lease, null)
  assert.throws(() => failLeasedTask(second.state, "worker-a", "lease-id-0002", 2, "spoof", false, t2, true), /identitas worker tidak cocok/)
})
