declare const process: { env: Record<string, string | undefined> };
import { get, head, put } from "@vercel/blob";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed, queryParam, readBody } from "./_lib/http.js";
import { resolvePrincipal, belongsToWorkspace, type Principal } from "./_lib/authorization.js";
import {
  createPatchApprovalRecord, decidePatchProposal, evaluatePatchAutoApproval,
  validatePatchProposal, type PatchApprovalRecord, type PatchAutoApprovalContext
} from "./_lib/orchestration.js";
import { BlobPatchApprovalStore, type PatchApprovalStore, type PrivateApprovalBlobPort } from "./_lib/patch-approval-store.js";
import { productionGitHubEvidenceProvider } from "./_lib/github-patch-evidence.js";

export interface PatchApprovalRouteDependencies {
  enabled: boolean;
  resolvePrincipal: (req: ApiRequest) => Promise<Principal | null>;
  createStore: () => PatchApprovalStore;
  /** Must return evidence fetched and verified server-side for this exact proposal/head. Never accept client-supplied CI booleans. */
  getVerifiedEvidence?: (record: PatchApprovalRecord) => Promise<PatchAutoApprovalContext | null>;
}
export function createPatchApprovalHandler(deps: PatchApprovalRouteDependencies) {
  return async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
    if (!deps.enabled) return jsonError(res, 404, "Patch approval queue is not enabled.");
    const principal = await deps.resolvePrincipal(req);
    if (!principal) return jsonError(res, 401, "Unauthorized.");
    if (principal.role !== "admin") return jsonError(res, 403, "Admin access is required.");
    const store = deps.createStore();
    if (req.method === "GET") {
      const id = queryParam(req, "id");
      if (!id) return jsonError(res, 400, "Proposal ID wajib diisi.");
      try {
        const record = await store.read(id);
        if (!record || !belongsToWorkspace(record, principal)) return jsonError(res, 404, "Patch proposal tidak ditemukan.");
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ record });
      } catch {
        return jsonError(res, 502, "Patch approval record gagal dibaca.");
      }
    }
    if (req.method !== "POST") return methodNotAllowed(res, "GET, POST");
    const body = readBody(req);
    try {
      if (body?.action === "submit") {
        const input = body.proposal as { proposalId?: unknown; patch?: unknown; allowedPaths?: unknown; candidateHead?: unknown; originRunId?: unknown } | undefined;
        if (!input || typeof input.proposalId !== "string" || typeof input.patch !== "string" || !Array.isArray(input.allowedPaths) || typeof input.candidateHead !== "string" || !/^[a-f0-9]{40}$/i.test(input.candidateHead)) {
          return jsonError(res, 400, "Proposal patch tidak lengkap.");
        }
        if (!input.allowedPaths.every(path => typeof path === "string")) return jsonError(res, 400, "Allowlist path tidak valid.");
        if (input.originRunId !== undefined && (!Number.isSafeInteger(input.originRunId) || Number(input.originRunId) <= 0)) return jsonError(res, 400, "Originating GitHub Actions run ID tidak valid.");
        const proposal = validatePatchProposal({ proposalId: input.proposalId, patch: input.patch, allowedPaths: input.allowedPaths as string[] });
        const record = createPatchApprovalRecord(proposal, principal.id);
        record.ownerId = principal.id;
        record.workspaceId = principal.workspaceId;
        record.patchContent = input.patch;
        record.candidateHead = input.candidateHead.toLowerCase();
        if (typeof input.originRunId === "number") record.originRunId = input.originRunId;
        await store.create(record);
        res.setHeader("Cache-Control", "no-store");
        return res.status(201).json({ record });
      }
      if (body?.action === "decide") {
        const id = typeof body.proposalId === "string" ? body.proposalId : "";
        const decision = body.decision;
        if (!id || (decision !== "approved" && decision !== "rejected")) return jsonError(res, 400, "Proposal ID dan keputusan valid wajib diisi.");
        const current = await store.read(id);
        if (!current || !belongsToWorkspace(current, principal)) return jsonError(res, 404, "Patch proposal tidak ditemukan.");
        const updated = decidePatchProposal(current, principal.id, decision, new Date().toISOString(), typeof body.note === "string" ? body.note : undefined);
        await store.save(updated);
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ record: updated });
      }
      if (body?.action === "auto-approve") {
        const id = typeof body.proposalId === "string" ? body.proposalId : "";
        if (!id) return jsonError(res, 400, "Proposal ID wajib diisi.");
        if (!deps.getVerifiedEvidence) return jsonError(res, 503, "Trusted CI evidence provider is not configured; automatic approval is fail-closed.");
        const current = await store.read(id);
        if (!current || !belongsToWorkspace(current, principal)) return jsonError(res, 404, "Patch proposal tidak ditemukan.");
        const evidence = await deps.getVerifiedEvidence(current);
        if (!evidence) return jsonError(res, 503, "Verified evidence is unavailable; proposal remains pending for review.");
        const result = evaluatePatchAutoApproval(current, evidence);
        if (result.status === "auto-approved") {
          // Re-read the queue record and re-fetch GitHub evidence immediately
          // before persistence. This rejects stale candidates and concurrent
          // human/system decisions; the store performs a revision CAS as well.
          const latest = await store.read(id);
          if (!latest || latest.status !== "pending" || latest.decision
            || (latest.revision ?? 1) !== (current.revision ?? 1)
            || latest.candidateHead !== current.candidateHead) {
            return jsonError(res, 409, "Patch approval candidate changed during verification; no automatic decision was recorded.");
          }
          const finalEvidence = await deps.getVerifiedEvidence(latest);
          if (!finalEvidence) return jsonError(res, 503, "Final exact-head evidence could not be revalidated; proposal remains pending.");
          const finalResult = evaluatePatchAutoApproval(latest, finalEvidence);
          if (finalResult.status !== "auto-approved") {
            res.setHeader("Cache-Control", "no-store");
            return res.status(409).json({ status: finalResult.status, reason: finalResult.reason, record: finalResult.record });
          }
          await store.save(finalResult.record);
          res.setHeader("Cache-Control", "no-store");
          return res.status(200).json({ status: finalResult.status, reason: finalResult.reason, record: finalResult.record });
        }
        res.setHeader("Cache-Control", "no-store");
        return res.status(409).json({ status: result.status, reason: result.reason, record: result.record });
      }
      return jsonError(res, 400, "Action tersedia: submit, decide, auto-approve.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Patch approval operation failed.";
      if (/already exists|already been decided|different authenticated reviewer|expired|allowlist|patch|proposal|revision conflict|concurrent/i.test(message)) {
        return jsonError(res, 409, message);
      }
      return jsonError(res, 502, "Patch approval operation failed safely.");
    }
  };
}
const blobPort = { get, head, put } as unknown as PrivateApprovalBlobPort;
export default createPatchApprovalHandler({
  enabled: process.env.EDU3D_PATCH_APPROVALS_ENABLED === "true",
  resolvePrincipal,
  createStore: () => new BlobPatchApprovalStore(blobPort),
  getVerifiedEvidence: productionGitHubEvidenceProvider
});
