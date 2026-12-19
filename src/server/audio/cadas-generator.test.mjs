import test from "node:test";
import assert from "node:assert/strict";
import { prepareCadasVoiceRun } from "./cadas-generator.ts";

const srt = [
  "1",
  "00:00:00,000 --> 00:00:02,500",
  "Halo, selamat belajar.",
  "",
  "2",
  "00:00:03,000 --> 00:00:05,500",
  "Hari ini kita belajar matematika."
].join("\n");

test("CADAS dry-run retains project/revision, cue order and stable hashes", () => {
  const plan = prepareCadasVoiceRun({
    projectId: "project-1",
    revisionId: "revision-7",
    srtText: srt,
    createdAt: "2026-12-19T00:00:00.000Z",
  });
  assert.equal(plan.subsystem, "edu3d.cadas-voice-generator");
  assert.equal(plan.projectId, "project-1");
  assert.equal(plan.revisionId, "revision-7");
  assert.deepEqual(plan.cues.map((cue) => cue.cueId), ["cue-0001", "cue-0002"]);
  assert.equal(plan.groupCount, 1);
  assert.equal(plan.groups[0].cueIds.length, 2);
  assert.match(plan.sourceSha256, /^[a-f0-9]{64}$/);
  assert.match(plan.cues[0].textSha256, /^[a-f0-9]{64}$/);
});

test("CADAS dry-run rejects invalid project identity and malformed SRT", () => {
  assert.throws(() => prepareCadasVoiceRun({ projectId: "../bad", revisionId: "r1", srtText: srt }));
  assert.throws(() => prepareCadasVoiceRun({ projectId: "p1", revisionId: "r1", srtText: "not an srt" }));
});

test("CADAS dry-run validates voice profile and timestamp", () => {
  assert.throws(() => prepareCadasVoiceRun({ projectId: "p1", revisionId: "r1", srtText: srt, profile: { voice: "../voice" } }));
  assert.throws(() => prepareCadasVoiceRun({ projectId: "p1", revisionId: "r1", srtText: srt, createdAt: "invalid" }));
});
