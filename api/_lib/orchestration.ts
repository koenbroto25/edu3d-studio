/**
 * Deterministic orchestration kernel. Provider and persistence adapters are injected;
 * this module never performs network, GitHub, Blob, deployment, or paid-model actions.
 */
export type TaskStatus = "pending" | "ready" | "running" | "succeeded" | "failed" | "blocked" | "cancelled";
export type RiskClass = "low" | "medium" | "high" | "external";
export interface Evidence { kind: "test" | "review" | "artifact" | "approval" | "log"; ref: string; sha?: string; passed: boolean; }
export interface WorkerTask<I = unknown> {
  id: string; title: string; worker: string; dependsOn: string[]; input: I;
  risk: RiskClass; allowedPaths: string[]; maxAttempts?: number; timeoutMs?: number; estimatedTokens?: number;
}
export interface RunPlan { id: string; version: number; goal: string; tasks: WorkerTask[]; maxConcurrency: number; tokenBudget: number; allowLiveProviders: boolean; allowExternalEffects: boolean; }
export interface TaskRecord { taskId: string; status: TaskStatus; attempts: number; output?: unknown; error?: string; evidence: Evidence[]; startedAt?: string; finishedAt?: string; }
export interface RunRecord { runId: string; ownerId?: string; workspaceId?: string; plan: RunPlan; planVersion: number; status: "queued" | "running" | "succeeded" | "failed" | "cancelled" | "needs_approval"; tasks: Record<string, TaskRecord>; tokenUsage: number; events: Array<{ at: string; type: string; taskId?: string; detail?: string }>; }
export interface WorkerContext { runId: string; task: WorkerTask; attempt: number; signal: AbortSignal; completed: Readonly<Record<string, unknown>>; }
export type Worker = (context: WorkerContext) => Promise<{ output: unknown; evidence?: Evidence[]; tokensUsed?: number }>;
export interface RunStore { create(record: RunRecord): Promise<void>; save(record: RunRecord): Promise<void>; }
export interface OrchestratorOptions { workers: Record<string, Worker>; store: RunStore; now?: () => string; cancelled?: () => boolean; }

const TERMINAL = new Set<TaskStatus>(["succeeded", "failed", "blocked", "cancelled"]);
const safePath = (path: string) => path.length > 0 && !path.startsWith("/") && !path.includes("\\") && !path.includes("*") && !path.includes(":") && path.split("/").every(segment => segment.length > 0 && segment !== "." && segment !== "..");

export function validatePlan(plan: RunPlan): string[] {
  const errors: string[] = [];
  if (!/^[a-z0-9][a-z0-9._-]{1,63}$/i.test(plan.id) || !plan.goal.trim()) errors.push("run id and goal are invalid or missing");
  if (!Number.isInteger(plan.version) || plan.version < 1) errors.push("plan version must be a positive integer");
  if (!Number.isInteger(plan.maxConcurrency) || plan.maxConcurrency < 1 || plan.maxConcurrency > 8) errors.push("maxConcurrency must be between 1 and 8");
  if (!Number.isFinite(plan.tokenBudget) || plan.tokenBudget < 0) errors.push("tokenBudget must be non-negative");
  const ids = new Set<string>();
  for (const task of plan.tasks) {
    if (!/^[a-z0-9][a-z0-9._-]{0,63}$/i.test(task.id)) errors.push("invalid task id: " + task.id);
    if (ids.has(task.id)) errors.push("duplicate task id: " + task.id);
    ids.add(task.id);
    if (!task.title.trim() || !task.worker.trim()) errors.push("task " + task.id + " requires title and worker");
    if (!Array.isArray(task.dependsOn) || new Set(task.dependsOn).size !== task.dependsOn.length) errors.push("task " + task.id + " has invalid dependencies");
    if (!Array.isArray(task.allowedPaths) || task.allowedPaths.some(path => !safePath(path))) errors.push("task " + task.id + " has unsafe allowed path");
    if ((task.maxAttempts ?? 2) < 1 || (task.maxAttempts ?? 2) > 3) errors.push("task " + task.id + " maxAttempts must be 1..3");
    if ((task.timeoutMs ?? 60000) < 100 || (task.timeoutMs ?? 60000) > 300000) errors.push("task " + task.id + " timeout must be 100..300000ms");
  }
  for (const task of plan.tasks) for (const dependency of task.dependsOn) {
    if (!ids.has(dependency)) errors.push("task " + task.id + " depends on missing task " + dependency);
    if (dependency === task.id) errors.push("task " + task.id + " cannot depend on itself");
  }
  const byId = new Map(plan.tasks.map(task => [task.id, task]));
  const visiting = new Set<string>(), visited = new Set<string>();
  const visit = (id: string) => {
    if (visiting.has(id)) { errors.push("dependency cycle at " + id); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dep of byId.get(id)?.dependsOn ?? []) if (byId.has(dep)) visit(dep);
    visiting.delete(id); visited.add(id);
  };
  for (const task of plan.tasks) visit(task.id);
  return [...new Set(errors)];
}

export function createRunRecord(plan: RunPlan, now = new Date().toISOString()): RunRecord {
  const errors = validatePlan(plan);
  if (errors.length) throw new Error("Invalid plan: " + errors.join("; "));
  const tasks: RunRecord["tasks"] = {};
  for (const task of plan.tasks) tasks[task.id] = { taskId: task.id, status: "pending", attempts: 0, evidence: [] };
  return { runId: plan.id, plan: structuredClone(plan), planVersion: plan.version, status: "queued", tasks, tokenUsage: 0, events: [{ at: now, type: "run.created", detail: "plan-v" + plan.version }] };
}
function canRun(task: WorkerTask, record: RunRecord): boolean { return task.dependsOn.every(id => record.tasks[id]?.status === "succeeded"); }
function dependenciesFailed(task: WorkerTask, record: RunRecord): boolean { return task.dependsOn.some(id => ["failed", "blocked", "cancelled"].includes(record.tasks[id]?.status ?? "")); }
function event(record: RunRecord, type: string, now: () => string, taskId?: string, detail?: string) {
  record.events.push({ at: now(), type, ...(taskId ? { taskId } : {}), ...(detail ? { detail } : {}) });
}

export async function executePlan(plan: RunPlan, options: OrchestratorOptions, existingRecord?: RunRecord): Promise<RunRecord> {
  const errors = validatePlan(plan);
  if (errors.length) throw new Error("Invalid plan: " + errors.join("; "));
  const now = options.now ?? (() => new Date().toISOString());
  const record = existingRecord ?? createRunRecord(plan, now());
  if (record.runId !== plan.id || record.planVersion !== plan.version) throw new Error("Resume plan identity mismatch.");
  if (existingRecord) {
    if (record.status === "succeeded") throw new Error("A succeeded run cannot be resumed.");
    if (record.plan?.id !== plan.id || record.plan?.version !== plan.version) throw new Error("Persisted run is missing its original plan.");
    for (const task of plan.tasks) {
      const state = record.tasks[task.id];
      if (!state) throw new Error("Persisted run is missing task state: " + task.id);
      if (state.status === "running" || state.status === "ready" || state.status === "cancelled"
        || (state.status === "failed" && state.attempts < (task.maxAttempts ?? 2))
        || state.status === "blocked") {
        state.status = "pending"; state.error = undefined; state.finishedAt = undefined;
      }
    }
    event(record, "run.resumed", now, undefined, "recovered persisted checkpoint");
  } else {
    await options.store.create(record);
    event(record, "run.started", now);
  }
  record.status = "running";
  await options.store.save(record);
  const outputs: Record<string, unknown> = {};
  for (const task of plan.tasks) if (record.tasks[task.id].status === "succeeded") outputs[task.id] = record.tasks[task.id].output;
  const active = new Map<string, Promise<void>>();
  let halted = false;

  const execute = async (task: WorkerTask) => {
    const state = record.tasks[task.id], worker = options.workers[task.worker];
    if (!worker) { state.status = "failed"; state.error = "Worker is not registered."; event(record, "task.failed", now, task.id, state.error); return; }
    for (let attempt = state.attempts + 1; attempt <= (task.maxAttempts ?? 2); attempt++) {
      if (options.cancelled?.()) { state.status = "cancelled"; event(record, "task.cancelled", now, task.id); return; }
      state.status = "running"; state.attempts = attempt; state.startedAt ??= now(); event(record, "task.started", now, task.id, "attempt " + attempt);
      const controller = new AbortController();
      let timeout: ReturnType<typeof setTimeout> | undefined;
      try {
        const timeoutPromise = new Promise<never>((_, reject) => {
          timeout = setTimeout(() => { controller.abort(); reject(new Error("Task timed out.")); }, task.timeoutMs ?? 60000);
        });
        const result = await Promise.race([worker({ runId: plan.id, task, attempt, signal: controller.signal, completed: outputs }), timeoutPromise]);
        if (timeout) clearTimeout(timeout);
        const tokens = Math.max(0, Math.floor(result.tokensUsed ?? 0));
        if (record.tokenUsage + tokens > plan.tokenBudget) throw new Error("Run token budget exceeded.");
        record.tokenUsage += tokens; state.output = result.output; state.evidence = result.evidence ?? [];
        state.status = "succeeded"; state.finishedAt = now(); outputs[task.id] = result.output;
        event(record, "task.succeeded", now, task.id); return;
      } catch (error) {
        if (timeout) clearTimeout(timeout);
        state.error = error instanceof Error ? error.message : "Worker failed.";
        event(record, "task.retry", now, task.id, state.error);
      }
    }
    state.status = "failed"; state.finishedAt = now(); event(record, "task.failed", now, task.id, state.error);
  };

  while (true) {
    if (options.cancelled?.()) {
      halted = true;
      for (const state of Object.values(record.tasks)) if (state.status === "pending" || state.status === "ready") state.status = "cancelled";
      break;
    }
    for (const task of plan.tasks) {
      const state = record.tasks[task.id];
      if (state.status !== "pending") continue;
      const policy = authorizeTask(task, plan);
      if (!policy.allowed) { state.status = "blocked"; state.error = policy.reason; event(record, "task.blocked", now, task.id, policy.reason); }
      else if (dependenciesFailed(task, record)) { state.status = "blocked"; state.error = "A dependency did not succeed."; event(record, "task.blocked", now, task.id); }
      else if (canRun(task, record)) state.status = "ready";
    }
    while (active.size < plan.maxConcurrency) {
      const next = plan.tasks.find(task => record.tasks[task.id].status === "ready" && !active.has(task.id));
      if (!next) break;
      active.set(next.id, execute(next).finally(() => active.delete(next.id)));
    }
    await options.store.save(record);
    if (active.size) { await Promise.race(active.values()); continue; }
    if (!Object.values(record.tasks).some(state => !TERMINAL.has(state.status))) break;
    for (const state of Object.values(record.tasks)) if (state.status === "pending" || state.status === "ready") {
      state.status = "blocked"; state.error = "No runnable dependency path."; event(record, "task.blocked", now, state.taskId);
    }
    break;
  }
  await Promise.all(active.values());
  const states = Object.values(record.tasks);
  record.status = halted || states.some(state => state.status === "cancelled") ? "cancelled"
    : states.some(state => state.status === "failed" || state.status === "blocked") ? "failed" : "succeeded";
  event(record, "run." + record.status, now); await options.store.save(record); return record;
}

export function authorizeTask(task: WorkerTask, plan: RunPlan): { allowed: boolean; reason?: string } {
  if (task.risk === "external" && !plan.allowExternalEffects) return { allowed: false, reason: "External side effects require explicit approval." };
  if (task.risk === "high" && !plan.allowLiveProviders) return { allowed: false, reason: "High-risk/live provider work is disabled." };
  if (task.worker.toLowerCase().includes("gemini") && !plan.allowLiveProviders) return { allowed: false, reason: "Live Gemini calls are disabled; use a mock provider." };
  return { allowed: true };
}
export interface GeminiKeyHealth { alias: string; key: string; cooldownUntil: number; failures: number; lastLatencyMs?: number; }
export class GeminiKeyRouter {
  private cursor = 0;
  private readonly health: GeminiKeyHealth[];
  private readonly cooldownMs: number;
  constructor(keys: Array<{ alias: string; key: string }>, cooldownMs = 30000) {
    this.cooldownMs = cooldownMs;
    this.health = keys.filter(item => item.alias && item.key).map(item => ({ ...item, cooldownUntil: 0, failures: 0 }));
  }
  next(now = Date.now()): { alias: string; key: string } | null {
    if (!this.health.length) return null;
    for (let offset = 0; offset < this.health.length; offset++) {
      const index = (this.cursor + offset) % this.health.length, item = this.health[index];
      if (item.cooldownUntil <= now) { this.cursor = (index + 1) % this.health.length; return { alias: item.alias, key: item.key }; }
    }
    return null;
  }
  report(alias: string, result: { status?: number; latencyMs?: number }, now = Date.now()): void {
    const item = this.health.find(entry => entry.alias === alias); if (!item) return;
    item.lastLatencyMs = result.latencyMs;
    if (result.status === 429 || result.status === 401 || result.status === 403 || (result.status ?? 200) >= 500) {
      item.failures++; item.cooldownUntil = now + Math.min(this.cooldownMs * 2 ** (item.failures - 1), 300000);
    } else if ((result.status ?? 200) < 400) { item.failures = 0; item.cooldownUntil = 0; }
  }
  snapshot(): Array<Omit<GeminiKeyHealth, "key">> { return this.health.map(({ key: _secret, ...safe }) => safe); }
}
export interface ApprovalGate { id: string; required: boolean; approved: boolean; reason: string; }
export function mediaPipelineGates(): ApprovalGate[] {
  return [
    { id: "source-rights", required: true, approved: false, reason: "Source provenance and usage rights review." },
    { id: "academic-review", required: true, approved: false, reason: "Teacher/owner academic approval." },
    { id: "provider-budget", required: true, approved: false, reason: "Explicit live-provider and budget authorization." },
    { id: "media-qa", required: true, approved: false, reason: "Rendered media inspected for quality and accessibility." },
    { id: "publication", required: true, approved: false, reason: "Explicit external publication approval." }
  ];
}
export function canStartMediaPipeline(gates: ApprovalGate[]): boolean { return gates.every(gate => !gate.required || gate.approved); }

export type FailureCategory = "test" | "typecheck" | "dependency" | "security" | "timeout" | "provider-quota" | "provider" | "unknown";
export function classifyFailure(message: string): FailureCategory {
  const value = message.toLowerCase();
  if (/timeout|timed out|deadline/.test(value)) return "timeout";
  if (/429|quota|rate limit|resource_exhausted/.test(value)) return "provider-quota";
  if (/gemini|google api|provider/.test(value)) return "provider";
  if (/npm audit|vulnerability|dependency/.test(value)) return "dependency";
  if (/secret|credential|unauthorized|forbidden|rls|answer.key|privacy/.test(value)) return "security";
  if (/tsc|typecheck|typescript|type error/.test(value)) return "typecheck";
  if (/assert|expect|test failed|playwright/.test(value)) return "test";
  return "unknown";
}
export function sanitizeFailureMessage(message: string): string {
  return message
    .replace(/Bearer\s+[^\s]+/gi, "Bearer [REDACTED]")
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED_GOOGLE_KEY]")
    .replace(/gh[pousr]_[A-Za-z0-9_]{20,}/g, "[REDACTED_GITHUB_TOKEN]")
    .replace(/((?:api[_-]?key|password|credential|secret|access[_-]?token)\s*[:=]\s*)[^\s,;]+/gi, "$1[REDACTED]")
    .slice(0, 1200);
}
export interface VerificationResult { passed: boolean; message?: string; evidence?: Evidence[]; }
export interface RepairAttemptResult { patchRef: string; evidence?: Evidence[]; }
export interface VerificationRepairResult {
  passed: boolean; attempts: number; category?: FailureCategory; patchRefs: string[];
  evidence: Evidence[]; stoppedReason?: string;
}
export interface VerificationRepairOptions {
  maxRepairs: number;
  verify: () => Promise<VerificationResult>;
  repair: (failure: { category: FailureCategory; message: string; attempt: number }) => Promise<RepairAttemptResult>;
  approveRepair?: (category: FailureCategory) => boolean;
}
/** Bounded verify/repair/retest loop. The repair adapter must return an auditable patch reference. */
export async function runVerificationRepairLoop(options: VerificationRepairOptions): Promise<VerificationRepairResult> {
  if (!Number.isInteger(options.maxRepairs) || options.maxRepairs < 0 || options.maxRepairs > 2) {
    throw new Error("maxRepairs must be between 0 and 2.");
  }
  const evidence: Evidence[] = [], patchRefs: string[] = [];
  let category: FailureCategory | undefined;
  for (let attempt = 0; attempt <= options.maxRepairs; attempt++) {
    const verification = await options.verify();
    evidence.push(...(verification.evidence ?? []));
    if (verification.passed) return { passed: true, attempts: attempt, ...(category ? { category } : {}), patchRefs, evidence };
    const message = sanitizeFailureMessage(verification.message ?? "Verification failed.");
    category = classifyFailure(message);
    if (attempt === options.maxRepairs) return { passed: false, attempts: attempt, category, patchRefs, evidence, stoppedReason: "repair limit reached" };
    if (category === "security" || category === "dependency" || category === "provider-quota" || category === "provider") {
      return { passed: false, attempts: attempt, category, patchRefs, evidence, stoppedReason: "failure category requires human/provider approval" };
    }
    if (category === "unknown" || options.approveRepair?.(category) === false) {
      return { passed: false, attempts: attempt, category, patchRefs, evidence, stoppedReason: "repair was not approved for this failure category" };
    }
    const repaired = await options.repair({ category, message, attempt: attempt + 1 });
    if (!repaired.patchRef || repaired.patchRef.length > 300) throw new Error("Repair worker must return a bounded patch reference.");
    patchRefs.push(repaired.patchRef);
    evidence.push(...(repaired.evidence ?? []));
  }
  return { passed: false, attempts: options.maxRepairs, category, patchRefs, evidence, stoppedReason: "repair loop ended" };
}


/** A deterministic, provider-free pilot exercising all six operational lanes. */
export function createEdu3dPilotPlan(runId = "edu3d-six-lane-pilot"): RunPlan {
  const lanes = [
    { id: "lane-a-manifest", title: "Manifest contract dry-run", dependsOn: [] },
    { id: "lane-b-academic", title: "Academic governance dry-run", dependsOn: [] },
    { id: "lane-c-ux", title: "Student and teacher UX dry-run", dependsOn: [] },
    { id: "lane-d-security", title: "Security and privacy dry-run", dependsOn: [] },
    { id: "lane-e-orchestrator", title: "Orchestration regression dry-run", dependsOn: [] },
    { id: "lane-f-ci", title: "CI and evidence aggregation dry-run", dependsOn: ["lane-a-manifest", "lane-b-academic", "lane-c-ux", "lane-d-security", "lane-e-orchestrator"] }
  ];
  return {
    id: runId, version: 1,
    goal: "Verify six-lane Edu3D orchestration without live providers or production side effects.",
    tasks: lanes.map(lane => ({
      ...lane, worker: "mock-acceptance", input: { lane: lane.id }, risk: "low" as const,
      allowedPaths: ["docs", "api/_lib"], maxAttempts: 2, estimatedTokens: 0
    })),
    maxConcurrency: 4, tokenBudget: 0, allowLiveProviders: false, allowExternalEffects: false
  };
}
function createPilotWorkers(): Record<string, Worker> {
  return {
    "mock-acceptance": async ({ task }) => ({
      output: { lane: task.id, mode: "dry-run", accepted: true },
      evidence: [{ kind: "test", ref: "pilot/" + task.id, passed: true }],
      tokensUsed: 0
    })
  };
}
export async function runEdu3dPilot(store: RunStore, now?: () => string): Promise<RunRecord> {
  const plan = createEdu3dPilotPlan("edu3d-six-lane-pilot-" + crypto.randomUUID());
  return executePlan(plan, { workers: createPilotWorkers(), store, ...(now ? { now } : {}) });
}
export async function resumeEdu3dPilot(record: RunRecord, store: RunStore, now?: () => string): Promise<RunRecord> {
  const plan = record.plan;
  if (!plan || plan.goal !== "Verify six-lane Edu3D orchestration without live providers or production side effects."
    || plan.allowLiveProviders || plan.allowExternalEffects
    || plan.tasks.length !== 6 || plan.tasks.some(task => task.worker !== "mock-acceptance" || task.risk !== "low")) {
    throw new Error("Only the fixed mock-only Edu3D pilot can be resumed.");
  }
  return executePlan(plan, { workers: createPilotWorkers(), store, ...(now ? { now } : {}) }, record);
}


export interface PatchProposalInput {
  proposalId: string;
  patch: string;
  allowedPaths: string[];
}
export interface ValidatedPatchProposal {
  proposalId: string;
  patchRef: string;
  files: string[];
  patchBytes: number;
}
/**
 * Validates an untrusted unified-diff proposal without applying it.
 * No filesystem, Git, network, provider, or commit side effects are performed.
 */
export function validatePatchProposal(input: PatchProposalInput): ValidatedPatchProposal {
  if (!/^[a-z0-9][a-z0-9._-]{2,79}$/i.test(input.proposalId)) {
    throw new Error("Patch proposal ID is invalid.");
  }
  if (typeof input.patch !== "string" || input.patch.length === 0 || input.patch.length > 64 * 1024) {
    throw new Error("Patch must be non-empty and no larger than 64 KiB.");
  }
  if (!Array.isArray(input.allowedPaths) || input.allowedPaths.length === 0
    || input.allowedPaths.some(path => !safePath(path))) {
    throw new Error("Patch allowlist is invalid.");
  }
  if (/^(?:GIT binary patch|Binary files )/m.test(input.patch)) {
    throw new Error("Binary patches are not accepted.");
  }
  if (/(?:AIza[0-9A-Za-z_-]{20,}|gh[pousr]_[A-Za-z0-9_]{20,}|Bearer\s+\S+|(?:api[_-]?key|password|secret|access[_-]?token)\s*[:=]\s*\S+)/i.test(input.patch)) {
    throw new Error("Patch contains a possible secret.");
  }
  const oldPaths = [...input.patch.matchAll(/^--- a\/(.+)$/gm)].map(match => match[1]);
  const paths = [...input.patch.matchAll(/^\+\+\+ b\/(.+)$/gm)].map(match => match[1]);
  if (paths.length === 0 || paths.length > 10 || new Set(paths).size !== paths.length || oldPaths.length !== paths.length) {
    throw new Error("Patch must modify between one and ten unique existing files.");
  }
  for (let index = 0; index < paths.length; index++) {
    const path = paths[index];
    if (oldPaths[index] !== path || !safePath(path)
      || !input.allowedPaths.some(root => path === root || path.startsWith(root.replace(/\/$/, "") + "/"))) {
      throw new Error("Patch path is outside the approved allowlist or attempts a rename/create/delete.");
    }
  }
  return {
    proposalId: input.proposalId,
    patchRef: "patch-proposal/" + input.proposalId,
    files: paths,
    patchBytes: new TextEncoder().encode(input.patch).byteLength
  };
}


export type PatchApprovalStatus = "pending" | "approved" | "rejected";
export interface PatchApprovalRecord {
  proposal: ValidatedPatchProposal;
  proposerId: string;
  status: PatchApprovalStatus;
  createdAt: string;
  expiresAt: string;
  decision?: { reviewerId: string; status: "approved" | "rejected"; decidedAt: string; note?: string };
  ownerId?: string;
  workspaceId?: string;
  patchContent?: string;
  candidateHead?: string;
  /** Failed originating push run; server verifies its workflow/job identity. */
  originRunId?: number;
  /** Monotonic CAS revision for durable approval decisions. */
  revision?: number;
}
/** Creates a review record only; approval never applies or executes a patch. */
export function createPatchApprovalRecord(
  proposal: ValidatedPatchProposal,
  proposerId: string,
  now = new Date().toISOString(),
  ttlMs = 24 * 60 * 60 * 1000
): PatchApprovalRecord {
  if (!proposerId.trim() || !Number.isFinite(Date.parse(now))
    || !Number.isInteger(ttlMs) || ttlMs < 60_000 || ttlMs > 7 * 24 * 60 * 60 * 1000) {
    throw new Error("Patch approval record metadata is invalid.");
  }
  return {
    proposal: structuredClone(proposal), proposerId, status: "pending",
    createdAt: now, expiresAt: new Date(Date.parse(now) + ttlMs).toISOString(), revision: 1
  };
}
/** Enforces separation of duties and a single immutable human decision. */
export function decidePatchProposal(
  record: PatchApprovalRecord,
  reviewerId: string,
  decision: "approved" | "rejected",
  now = new Date().toISOString(),
  note?: string
): PatchApprovalRecord {
  if (!reviewerId.trim() || reviewerId === record.proposerId) {
    throw new Error("A different authenticated reviewer is required.");
  }
  if (record.status !== "pending" || record.decision) {
    throw new Error("Patch proposal has already been decided.");
  }
  if (!Number.isFinite(Date.parse(now)) || Date.parse(now) > Date.parse(record.expiresAt)) {
    throw new Error("Patch proposal has expired.");
  }
  if (note && note.length > 500) throw new Error("Review note exceeds 500 characters.");
  return {
    ...structuredClone(record), status: decision, revision: (record.revision ?? 1) + 1,
    decision: { reviewerId, status: decision, decidedAt: now, ...(note ? { note } : {}) }
  };
}


export type PatchAutoApprovalFailureCategory =
  | "test" | "typecheck" | "dependency" | "security"
  | "timeout" | "provider-quota" | "provider" | "unknown";

export interface PatchAutoApprovalContext {
  /** Must be produced by trusted CI triage, never inferred from caller input. */
  failureCategory: PatchAutoApprovalFailureCategory;
  ciPassed: boolean;
  securityScanPassed: boolean;
  dependencyAuditPassed: boolean;
  exactHeadVerified: boolean;
}
export interface PatchAutoApprovalResult {
  status: "auto-approved" | "manual-review" | "rejected";
  reason: string;
  record: PatchApprovalRecord;
}
const AUTO_APPROVAL_PATH = /^(?:docs\/|documentation\/|tests?\/|__tests__\/)|\.(?:test|spec)\.[cm]?[jt]sx?$/i;
const NEVER_AUTO_APPROVE_PATH = /(?:^|\/)(?:api|auth|security|migrations?|\.github|\.vercel|infra|database|db)(?:\/|$)|(?:^|\/)(?:package(?:-lock)?\.json|pnpm-lock\.yaml|yarn\.lock|vercel\.json|.*\.ya?ml|.*\.toml|.*\.env.*)$/i;
/**
 * Fail-closed policy: auto-approval is limited to tiny test/documentation-only
 * patches after exact-head CI, security scan and dependency audit all pass.
 * It records approval only; a separate sandbox/apply gate is still required.
 */
export function evaluatePatchAutoApproval(
  record: PatchApprovalRecord,
  context: PatchAutoApprovalContext,
  now = new Date().toISOString()
): PatchAutoApprovalResult {
  const manual = (reason: string): PatchAutoApprovalResult => ({ status: "manual-review", reason, record: structuredClone(record) });
  if (record.status !== "pending" || record.decision) return { status: "rejected", reason: "Proposal is not pending.", record: structuredClone(record) };
  if (!Number.isFinite(Date.parse(now)) || Date.parse(now) > Date.parse(record.expiresAt)) return { status: "rejected", reason: "Proposal has expired.", record: structuredClone(record) };
  if (!["test", "typecheck"].includes(context.failureCategory)) {
    return manual("Only trusted test/typecheck failure classifications are eligible; all other or unknown categories require manual review.");
  }
  if (!context.ciPassed || !context.securityScanPassed || !context.dependencyAuditPassed || !context.exactHeadVerified) {
    return manual("All exact-head CI, security, dependency and commit-identity checks must pass.");
  }
  if (record.proposal.patchBytes > 16 * 1024 || record.proposal.files.length > 3 || record.proposal.files.length === 0) {
    return manual("Patch exceeds the automatic approval size or file-count limit.");
  }
  if (record.proposal.files.some(path => NEVER_AUTO_APPROVE_PATH.test(path) || !AUTO_APPROVAL_PATH.test(path))) {
    return manual("Patch touches application, configuration, infrastructure or other non-test/documentation paths.");
  }
  const approved = decidePatchProposal(
    record, "system:auto-policy:v1", "approved", now,
    "Auto-approved by policy v1: test/documentation-only patch; exact-head CI, security scan and dependency audit passed."
  );
  return { status: "auto-approved", reason: "Low-risk policy checks passed. Patch application remains separately gated.", record: approved };
}
