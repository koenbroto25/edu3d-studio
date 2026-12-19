import { createHash } from "node:crypto";
import { parseSrt, groupSrtCues, type SrtCue } from "../../../api/_lib/srt.js";

export type CadasVoiceProfile = {
  provider: "gemini";
  model: string;
  voice: string;
  style: string;
};

export type CadasCue = SrtCue & {
  cueId: string;
  index: number;
  textSha256: string;
};

export type CadasVoiceRunPlan = {
  schemaVersion: 1;
  subsystem: "edu3d.cadas-voice-generator";
  projectId: string;
  revisionId: string;
  profile: CadasVoiceProfile;
  sourceSha256: string;
  cueCount: number;
  groupCount: number;
  cues: CadasCue[];
  groups: Array<{
    groupId: string;
    cueIds: string[];
    startMs: number;
    endMs: number;
    text: string;
  }>;
  createdAt: string;
};

const DEFAULT_STYLE = "Warm, clear, friendly teacher voice. Natural moderate pace. Read the transcript verbatim without summarizing, translating, adding, or omitting words.";

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function safeId(value: string, label: string): string {
  const normalized = value.trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/.test(normalized)) {
    throw new Error(label + " tidak valid.");
  }
  return normalized;
}

/**
 * Creates an immutable, provider-free generation plan. This is the dry-run
 * boundary used by the local CADAS workspace and CI; it never writes storage
 * or makes a paid provider request.
 */
export function prepareCadasVoiceRun(input: {
  projectId: string;
  revisionId: string;
  srtText: string;
  profile?: Partial<CadasVoiceProfile>;
  createdAt?: string;
}): CadasVoiceRunPlan {
  const projectId = safeId(input.projectId, "Project ID");
  const revisionId = safeId(input.revisionId, "Revision ID");
  if (typeof input.srtText !== "string" || input.srtText.length > 30000) {
    throw new Error("SRT harus berupa teks dengan maksimal 30.000 karakter.");
  }

  const model = input.profile?.model?.trim() || "gemini-3.8-flash-lite-tts";
  const voice = input.profile?.voice?.trim() || "Charon";
  const style = input.profile?.style?.trim() || DEFAULT_STYLE;
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(model)) throw new Error("Model TTS tidak valid.");
  if (!/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(voice)) throw new Error("Voice TTS tidak valid.");
  if (style.length > 500) throw new Error("Instruksi gaya suara maksimal 500 karakter.");

  const parsed = parseSrt(input.srtText);
  if (parsed.length > 60) throw new Error("Maksimal 60 cue dalam satu rencana produksi.");
  const cues: CadasCue[] = parsed.map((cue, index) => ({
    ...cue,
    cueId: `cue-${String(index + 1).padStart(4, "0")}`,
    index: index + 1,
    textSha256: sha256(cue.text),
  }));
  const grouped = groupSrtCues(cues, 8000);
  if (grouped.length > 3) throw new Error("Rencana melebihi 3 grup; pecah produksi menjadi beberapa batch.");

  let cueOffset = 0;
  const groups = grouped.map((group, index) => {
    const members = cues.slice(cueOffset, cueOffset + group.cueCount);
    cueOffset += group.cueCount;
    return {
      groupId: `group-${String(index + 1).padStart(3, "0")}`,
      cueIds: members.map((cue) => cue.cueId),
      startMs: group.startMs,
      endMs: group.endMs,
      text: group.text,
    };
  });

  const createdAt = input.createdAt ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(createdAt))) throw new Error("Waktu pembuatan run tidak valid.");

  return {
    schemaVersion: 1,
    subsystem: "edu3d.cadas-voice-generator",
    projectId,
    revisionId,
    profile: { provider: "gemini", model, voice, style },
    sourceSha256: sha256(input.srtText),
    cueCount: cues.length,
    groupCount: groups.length,
    cues,
    groups,
    createdAt,
  };
}
