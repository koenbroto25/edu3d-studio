import test from "node:test";
import assert from "node:assert/strict";
import {
  createLeaseTask, claimTaskLease, assertActiveTaskLease, heartbeatTaskLease,
  expireTaskLease, completeLeasedTask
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
