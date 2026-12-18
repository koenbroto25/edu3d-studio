export type TaskStatus = "queued" | "running" | "retrying" | "cancelled" | "failed" | "completed";
export type WorkflowStatus = "queued" | "running" | "cancelled" | "failed" | "completed";

export type TaskDefinition = {
  id: string;
  dependsOn?: string[];
  maxAttempts?: number;
};
export type TaskState = {
  id: string;
  dependsOn: string[];
  status: TaskStatus;
  attempt: number;
  maxAttempts: number;
  idempotencyKey: string;
  checkpoint: unknown | null;
  output: unknown | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
};
export type WorkflowState = {
  version: 1;
  status: WorkflowStatus;
  inputRevision: number;
  tasks: TaskState[];
  maxConcurrent: number;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
};

export function createWorkflow(
  definitions: TaskDefinition[],
  inputRevision: number,
  now = new Date().toISOString()
): WorkflowState {
  if (!Number.isInteger(inputRevision) || inputRevision < 1) throw new Error("inputRevision harus bilangan bulat positif.");
  if (!Array.isArray(definitions) || definitions.length < 1 || definitions.length > 100) {
    throw new Error("Workflow harus memiliki 1 sampai 100 task.");
  }
  const ids = new Set<string>();
  for (const item of definitions) {
    if (!item || typeof item.id !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,79}$/.test(item.id) || ids.has(item.id)) {
      throw new Error("Task ID tidak valid atau duplikat.");
    }
    ids.add(item.id);
  }
  const normalized = definitions.map((item) => {
    const dependencies = item.dependsOn ?? [];
    if (!Array.isArray(dependencies) || dependencies.some((id) => typeof id !== "string" || id === item.id)) {
      throw new Error("Dependensi task tidak valid.");
    }
    if (!Number.isInteger(item.maxAttempts ?? 3) || (item.maxAttempts ?? 3) < 1 || (item.maxAttempts ?? 3) > 5) {
      throw new Error("maxAttempts harus antara 1 dan 5.");
    }
    return { ...item, dependsOn: [...new Set(dependencies)], maxAttempts: item.maxAttempts ?? 3 };
  });
  for (const item of normalized) {
    if (item.dependsOn.some((id) => !ids.has(id))) throw new Error("Workflow memiliki dependensi yang tidak ditemukan.");
  }
  const visiting = new Set<string>(), visited = new Set<string>();
  const byId = new Map(normalized.map((item) => [item.id, item]));
  const visit = (id: string): void => {
    if (visiting.has(id)) throw new Error("Workflow tidak boleh memiliki siklus dependensi.");
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dependency of byId.get(id)!.dependsOn!) visit(dependency);
    visiting.delete(id);
    visited.add(id);
  };
  for (const item of normalized) visit(item.id);
  const tasks = normalized.map((item) => ({
    id: item.id, dependsOn: item.dependsOn!, status: "queued" as const, attempt: 0,
    maxAttempts: item.maxAttempts!, idempotencyKey: `rev-${inputRevision}:task-${item.id}`,
    checkpoint: null, output: null, error: null, createdAt: now, updatedAt: now
  }));
  return { version: 1, status: "queued", inputRevision, tasks, maxConcurrent: 2, createdAt: now, updatedAt: now, cancelledAt: null };
}

function refreshStatus(workflow: WorkflowState, now: string): WorkflowState {
  const tasks = workflow.tasks;
  const status: WorkflowStatus = workflow.cancelledAt ? "cancelled"
    : tasks.every((task) => task.status === "completed") ? "completed"
    : tasks.some((task) => task.status === "failed") ? "failed"
    : tasks.some((task) => task.status === "running" || task.status === "completed" || task.status === "retrying") ? "running"
    : "queued";
  return { ...workflow, status, updatedAt: now };
}

export function claimNextTask(workflow: WorkflowState, now = new Date().toISOString()): { workflow: WorkflowState; task: TaskState | null } {
  if (workflow.cancelledAt || workflow.status === "failed" || workflow.status === "completed") return { workflow, task: null };
  const runningCount = workflow.tasks.filter((task) => task.status === "running").length;
  if (runningCount >= workflow.maxConcurrent) return { workflow, task: null };
  const completed = new Set(workflow.tasks.filter((task) => task.status === "completed").map((task) => task.id));
  const task = workflow.tasks.find((candidate) =>
    (candidate.status === "queued" || candidate.status === "retrying")
    && candidate.dependsOn.every((dependency) => completed.has(dependency))
  );
  if (!task) return { workflow: refreshStatus(workflow, now), task: null };
  const claimed = { ...task, status: "running" as const, attempt: task.attempt + 1, updatedAt: now, error: null };
  const next = { ...workflow, tasks: workflow.tasks.map((item) => item.id === task.id ? claimed : item) };
  return { workflow: refreshStatus(next, now), task: claimed };
}

function assertPayloadSize(value: unknown, label: string): void {
  let serialized: string;
  try { serialized = JSON.stringify(value); } catch { throw new Error(label + " harus berupa data JSON."); }
  if (typeof serialized !== "string" || new TextEncoder().encode(serialized).byteLength > 256 * 1024) {
    throw new Error(label + " maksimal 256 KiB.");
  }
}

export function saveTaskCheckpoint(workflow: WorkflowState, taskId: string, checkpoint: unknown, now = new Date().toISOString()): WorkflowState {
  assertPayloadSize(checkpoint, "Checkpoint");
  if (!workflow.tasks.some((task) => task.id === taskId && task.status === "running")) {
    throw new Error("Checkpoint hanya dapat disimpan untuk task yang sedang berjalan.");
  }
  return refreshStatus({ ...workflow, tasks: workflow.tasks.map((task) =>
    task.id === taskId ? { ...task, checkpoint, updatedAt: now } : task
  ) }, now);
}

export function completeTask(workflow: WorkflowState, taskId: string, output: unknown, now = new Date().toISOString()): WorkflowState {
  if (output === undefined) throw new Error("Output task wajib disediakan.");
  assertPayloadSize(output, "Output task");
  const found = workflow.tasks.some((task) => task.id === taskId && task.status === "running");
  if (!found) throw new Error("Task tidak sedang berjalan.");
  return refreshStatus({ ...workflow, tasks: workflow.tasks.map((task) =>
    task.id === taskId ? { ...task, status: "completed", output, error: null, updatedAt: now } : task
  ) }, now);
}

export function failTask(
  workflow: WorkflowState, taskId: string, error: string, retryable = true, now = new Date().toISOString()
): WorkflowState {
  const current = workflow.tasks.find((task) => task.id === taskId && task.status === "running");
  if (!current) throw new Error("Task tidak sedang berjalan.");
  const retry = retryable && current.attempt < current.maxAttempts;
  return refreshStatus({ ...workflow, tasks: workflow.tasks.map((task) => task.id === taskId ? {
    ...task, status: retry ? "retrying" : "failed", error: error.trim().slice(0, 500) || "Task gagal.",
    updatedAt: now
  } : task) }, now);
}

export function cancelWorkflow(workflow: WorkflowState, now = new Date().toISOString()): WorkflowState {
  if (workflow.status === "completed" || workflow.status === "failed") return workflow;
  return refreshStatus({
    ...workflow, cancelledAt: now,
    tasks: workflow.tasks.map((task) => task.status === "completed" ? task : {
      ...task, status: "cancelled", updatedAt: now
    })
  }, now);
}

export function resumeWorkflow(workflow: WorkflowState, now = new Date().toISOString()): WorkflowState {
  if (workflow.status !== "cancelled" && workflow.status !== "failed") throw new Error("Hanya workflow cancelled/failed yang dapat dilanjutkan.");
  const tasks = workflow.tasks.map((task) => task.status === "cancelled" || task.status === "failed" || task.status === "running"
    ? { ...task, status: "queued" as const, attempt: task.status === "failed" ? 0 : task.attempt, updatedAt: now, error: null }
    : task);
  return refreshStatus({ ...workflow, cancelledAt: null, tasks }, now);
}
