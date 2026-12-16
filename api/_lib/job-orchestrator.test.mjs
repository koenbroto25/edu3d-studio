import test from "node:test";
import assert from "node:assert/strict";
import { createWorkflow, claimNextTask, completeTask, failTask, cancelWorkflow, resumeWorkflow, saveTaskCheckpoint } from "./job-orchestrator.ts";

test("validates task ids, dependencies, bounds and cycles", () => {
  assert.throws(() => createWorkflow([], 1));
  assert.throws(() => createWorkflow([{ id: "a", dependsOn: ["missing"] }], 1));
  assert.throws(() => createWorkflow([{ id: "a", dependsOn: ["b"] }, { id: "b", dependsOn: ["a"] }], 1), /siklus/);
  assert.throws(() => createWorkflow([{ id: "a", maxAttempts: 6 }], 1));
});

test("claims only dependency-ready tasks and completes a deterministic DAG", () => {
  let workflow = createWorkflow([{ id: "research" }, { id: "storyboard", dependsOn: ["research"] }, { id: "render", dependsOn: ["storyboard"] }], 7, "2026-12-16T00:00:00.000Z");
  assert.equal(workflow.tasks[0].idempotencyKey, "rev-7:task-research");
  let claimed = claimNextTask(workflow); workflow = claimed.workflow;
  assert.equal(claimed.task?.id, "research");
  assert.equal(claimNextTask(workflow).task, null);
  workflow = saveTaskCheckpoint(workflow, "research", { cursor: "source-2" });
  workflow = completeTask(workflow, "research", { sourceCount: 3 });
  claimed = claimNextTask(workflow); workflow = claimed.workflow;
  assert.equal(claimed.task?.id, "storyboard");
  workflow = completeTask(workflow, "storyboard", { shots: 2 });
  claimed = claimNextTask(workflow); workflow = claimed.workflow;
  assert.equal(claimed.task?.id, "render");
  workflow = completeTask(workflow, "render", { artifactId: "private-asset-1" });
  assert.equal(workflow.status, "completed");
});

test("retries within bound and dead-letters after final attempt", () => {
  let workflow = createWorkflow([{ id: "render", maxAttempts: 2 }], 1);
  workflow = claimNextTask(workflow).workflow;
  workflow = failTask(workflow, "render", "temporary provider outage");
  assert.equal(workflow.tasks[0].status, "retrying");
  workflow = claimNextTask(workflow).workflow;
  workflow = failTask(workflow, "render", "permanent render error");
  assert.equal(workflow.tasks[0].status, "failed");
  assert.equal(workflow.status, "failed");
});

test("cancels and resumes without losing completed outputs or checkpoints", () => {
  let workflow = createWorkflow([{ id: "source" }, { id: "render", dependsOn: ["source"] }], 2);
  workflow = claimNextTask(workflow).workflow;
  workflow = completeTask(workflow, "source", { sourceId: "src-1" });
  workflow = claimNextTask(workflow).workflow;
  workflow = saveTaskCheckpoint(workflow, "render", { frame: 20 });
  workflow = cancelWorkflow(workflow);
  assert.equal(workflow.status, "cancelled");
  workflow = resumeWorkflow(workflow);
  assert.equal(workflow.tasks[0].status, "completed");
  assert.equal(workflow.tasks[1].status, "queued");
  assert.deepEqual(workflow.tasks[1].checkpoint, { frame: 20 });
  assert.equal(claimNextTask(workflow).task?.id, "render");
});

test("bounds concurrent claims and persisted checkpoint/output payloads", () => {
  let workflow = createWorkflow([{ id: "a" }, { id: "b" }, { id: "c" }], 4);
  workflow = claimNextTask(workflow).workflow;
  workflow = claimNextTask(workflow).workflow;
  assert.equal(workflow.tasks.filter((task) => task.status === "running").length, 2);
  assert.equal(claimNextTask(workflow).task, null);
  assert.throws(() => saveTaskCheckpoint(workflow, "a", { huge: "x".repeat(300 * 1024) }), /256 KiB/);
  assert.throws(() => completeTask(workflow, "a", { huge: "x".repeat(300 * 1024) }), /256 KiB/);
});
