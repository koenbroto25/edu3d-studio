import test from "node:test";
import assert from "node:assert/strict";
import { G04_CHAPTERS } from "../data/g04-course.ts";
import { G04_MANUAL_SESSION_IDS, G04_ONLINE_SESSION_DELIVERY_MAP } from "../data/g04-session-delivery-map.ts";

test("canonical G04 map has 36 online sessions, 12 manual clinics and unique activity IDs",()=>{
 const rows=G04_ONLINE_SESSION_DELIVERY_MAP;
 assert.equal(rows.length,36);assert.equal(new Set(rows.map(x=>x.id)).size,36);
 assert.equal(G04_MANUAL_SESSION_IDS.length,12);assert.equal(new Set(G04_MANUAL_SESSION_IDS).size,12);
 for(const field of ["videoId","guidedHtmlId","independentItemId","transferId"]){
  const ids=rows.map(row=>row[field]);assert.equal(new Set(ids).size,36,field+" must be unique across online sessions");
 }
});

test("all nine chapter experiences reconcile to canonical online IDs and video IDs",()=>{
 const sessions=G04_CHAPTERS.flatMap(chapter=>chapter.experience.deliveryPlan.filter(item=>item.mode==="online"));
 assert.equal(G04_CHAPTERS.length,9);assert.equal(sessions.length,36);
 assert.deepEqual(sessions.map(item=>item.id).sort(),G04_ONLINE_SESSION_DELIVERY_MAP.map(item=>item.id).sort());
 for(const session of sessions){
  const canonical=G04_ONLINE_SESSION_DELIVERY_MAP.find(item=>item.id===session.id);
  assert.ok(canonical,session.id+" must exist in the canonical student map");
  assert.equal(session.videoId,canonical.videoId);
  assert.ok(G04_CHAPTERS.find(chapter=>chapter.experience.videoPlan.some(video=>video.id===canonical.videoId)),canonical.videoId);
 }
});

test("manual clinics are teacher-only and never appear in the online delivery map",()=>{
 const online=new Set(G04_ONLINE_SESSION_DELIVERY_MAP.map(item=>item.id));
 for(const id of G04_MANUAL_SESSION_IDS)assert.equal(online.has(id),false);
 const manual=G04_CHAPTERS.flatMap(chapter=>chapter.experience.deliveryPlan.filter(item=>item.mode==="teacher-clinic").map(item=>item.id));
 assert.equal(manual.length,12);assert.deepEqual(manual.sort(),[...G04_MANUAL_SESSION_IDS].sort());
});

test("source confidence remains explicit by chapter and never overstates draft mappings",()=>{
 const statusByCode=Object.fromEntries(G04_CHAPTERS.map(chapter=>[chapter.code,chapter.sourceStatus]));
 assert.equal(statusByCode["G04-M01"],"crosswalk-verified");
 assert.equal(statusByCode["G04-M02"],"crosswalk-verified");
 for(const code of ["G04-M03","G04-M04","G04-M05","G04-M06","G04-M07","G04-M08","G04-M09"])assert.equal(statusByCode[code],"draft-from-mapping",code);
});
