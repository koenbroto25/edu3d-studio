export interface RevisionedProject {
  project: { id: string }
  revision: number
}

export function buildRestoredProjectRevision<T extends RevisionedProject & { project: { id: string; updatedAt?: string; ownerId?: string; workspaceId?: string } }>(
  snapshot: T, current: T, updatedAt: string
): T {
  if (snapshot.project.id !== current.project.id) throw new Error("Project ID tidak konsisten untuk pemulihan.");
  if (snapshot.project.workspaceId && current.project.workspaceId
    && snapshot.project.workspaceId !== current.project.workspaceId) {
    throw new Error("Workspace tidak konsisten untuk pemulihan revision.");
  }
  if (!Number.isSafeInteger(snapshot.revision) || snapshot.revision < 1 || snapshot.revision >= current.revision) throw new Error("Hanya snapshot revision terdahulu yang dapat dipulihkan.");
  if (!Number.isFinite(Date.parse(updatedAt))) throw new Error("Waktu pemulihan tidak valid.");
  const restored = structuredClone(snapshot);
  restored.revision = current.revision + 1;
  restored.project = { ...restored.project, updatedAt,
    ...(current.project.ownerId ? { ownerId: current.project.ownerId } : {}),
    ...(current.project.workspaceId ? { workspaceId: current.project.workspaceId } : {}) } as T["project"];
  return restored;
}

export interface ProjectSnapshot<T extends RevisionedProject> {
  manifest: T
  etag: string
}

/**
 * Persist the currently committed revision before attempting the conditional
 * current-manifest write. If the CAS loses a race, the saved revision is still
 * a valid snapshot (the previous current value), never an uncommitted proposal.
 */
export async function persistProjectUpdate<T extends RevisionedProject>(input: {
  current: ProjectSnapshot<T>
  next: T
  expectedRevision: number
  saveRevision: (manifest: T) => Promise<void>
  saveCurrent: (manifest: T, etag: string) => Promise<void>
}): Promise<void> {
  const { current, next, expectedRevision, saveRevision, saveCurrent } = input
  if (!current.etag) throw new Error("Project snapshot ETag wajib tersedia.")
  if (current.manifest.project.id !== next.project.id) throw new Error("Project ID tidak konsisten.")
  if (current.manifest.revision !== expectedRevision || next.revision !== expectedRevision + 1) {
    throw new Error("Project revision tidak konsisten.")
  }

  await saveRevision(current.manifest)
  await saveCurrent(next, current.etag)
}

/**
 * Return a coherent, newest-first history. The current manifest is authoritative
 * for its revision and is always included, even when an earlier history write
 * failed. Future revisions are uncommitted/orphan candidates and are excluded.
 */
export function mergeProjectRevisionHistory<T extends RevisionedProject>(stored: T[], current: T): T[] {
  const revisions = new Map<number, T>()
  for (const item of stored) {
    if (item.project.id !== current.project.id || item.revision >= current.revision) continue
    const existing = revisions.get(item.revision)
    if (existing && JSON.stringify(existing) !== JSON.stringify(item)) {
      throw new Error("Conflicting Project Manifest snapshots exist for the same revision.")
    }
    if (!existing) revisions.set(item.revision, item)
  }
  revisions.set(current.revision, current)
  return [...revisions.values()].sort((left, right) => right.revision - left.revision)
}
