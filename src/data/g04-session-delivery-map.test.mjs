import test from "node:test";
import assert from "node:assert/strict";
import { G04_CHAPTERS } from "./g04-course.ts";
import { G04_MANUAL_SESSION_IDS, G04_ONLINE_SESSION_DELIVERY_MAP } from "./g04-session-delivery-map.ts";

test("canonical G04 map contains 36 unique online sessions and 12 unique manual clinics", () => {
  const onlineIds = G04_ONLINE_SESSION_DELIVERY_MAP.map(item => item.id);
  assert.equal(onlineIds.length, 36);
  assert.equal(new Set(onlineIds).size, 36);
  assert.equal(G04_MANUAL_SESSION_IDS.length, 12);
  assert.equal(new Set(G04_MANUAL_SESSION_IDS).size, 12);
});

test("all nine chapter experiences reconcile to canonical online IDs and exact video IDs", () => {
  const sessions = G04_CHAPTERS.flatMap(chapter => chapter.experience.deliveryPlan.filter(item => item.mode === "online"));
  assert.equal(G04_CHAPTERS.length, 9);
  assert.equal(sessions.length, 36);
  assert.deepEqual(sessions.map(item => item.id).sort(), G04_ONLINE_SESSION_DELIVERY_MAP.map(item => item.id).sort());
  for (const session of sessions) {
    const canonical = G04_ONLINE_SESSION_DELIVERY_MAP.find(item => item.id === session.id);
    assert.ok(canonical, session.id + " must exist in the canonical student map");
    assert.equal(session.videoId, canonical.videoId);
    assert.ok(G04_CHAPTERS.find(chapter => chapter.experience.videoPlan.some(video => video.id === canonical.videoId)), canonical.videoId);
  }
});

test("manual clinics are teacher-only and never appear in the online delivery map", () => {
  const onlineIds = new Set(G04_ONLINE_SESSION_DELIVERY_MAP.map(item => item.id));
  for (const id of G04_MANUAL_SESSION_IDS) assert.equal(onlineIds.has(id), false);
  const manual = G04_CHAPTERS.flatMap(chapter => chapter.experience.deliveryPlan.filter(item => item.mode === "teacher-clinic").map(item => item.id));
  assert.equal(manual.length, 12);
  assert.deepEqual(manual.sort(), [...G04_MANUAL_SESSION_IDS].sort());
});
