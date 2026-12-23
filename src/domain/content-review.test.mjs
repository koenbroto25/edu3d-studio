import test from "node:test";import assert from "node:assert/strict";
import{assertLearnerPublicationAllowed,createContentReviewRecord,invalidateContentReviewForRevision,transitionContentReview}from"./content-review.ts";
const author={id:"author-1",role:"author"},reviewer={id:"reviewer-1",role:"reviewer"},admin={id:"admin-1",role:"admin"},at="2026-12-23T12:00:00.000Z";
const cmd=(action,actor,extra={})=>({action,actor,at,...extra});
test("requires submission, reviewer assignment, independent approval and Admin publication",()=>{let r=createContentReviewRecord(4);r=transitionContentReview(r,cmd("submit",author));r=transitionContentReview(r,cmd("assign",admin,{assigneeId:reviewer.id}));assert.throws(()=>transitionContentReview(r,cmd("approve",author)),/Reviewer/);r=transitionContentReview(r,cmd("approve",reviewer));assert.throws(()=>assertLearnerPublicationAllowed(r),/ditolak/);r=transitionContentReview(r,cmd("publish",admin));assertLearnerPublicationAllowed(r);assert.deepEqual(r.history.map(x=>x.action),["submit","assign","approve","publish"]);});
test("requires comments for changes and author resubmission",()=>{let r=createContentReviewRecord();r=transitionContentReview(r,cmd("submit",author));r=transitionContentReview(r,cmd("assign",admin,{assigneeId:reviewer.id}));assert.throws(()=>transitionContentReview(r,cmd("request_changes",reviewer)),/Komentar/);r=transitionContentReview(r,cmd("request_changes",reviewer,{comment:"Perbaiki sumber."}));r=transitionContentReview(r,cmd("resubmit",author));assert.equal(r.contentVersion,2);assert.equal(r.status,"submitted");});
test("prevents unassigned reviewer decisions and stale-version publication",()=>{let r=createContentReviewRecord();r=transitionContentReview(r,cmd("submit",author));r=transitionContentReview(r,cmd("assign",admin,{assigneeId:reviewer.id}));assert.throws(()=>transitionContentReview(r,cmd("approve",{id:"other",role:"reviewer"})),/ditugaskan/);r=transitionContentReview(r,cmd("approve",reviewer));assert.throws(()=>assertLearnerPublicationAllowed({...r,published:true,contentVersion:2}),/ditolak/);});
test("only Admin can unpublish and unpublishing blocks learner delivery",()=>{let r=createContentReviewRecord();r=transitionContentReview(r,cmd("submit",author));r=transitionContentReview(r,cmd("assign",admin,{assigneeId:reviewer.id}));r=transitionContentReview(r,cmd("approve",reviewer));r=transitionContentReview(r,cmd("publish",admin));assert.throws(()=>transitionContentReview(r,cmd("unpublish",reviewer)),/Admin/);r=transitionContentReview(r,cmd("unpublish",admin));assert.throws(()=>assertLearnerPublicationAllowed(r),/ditolak/);});
test("rejects invalid versions and audit identity",()=>{assert.throws(()=>createContentReviewRecord(0),/Versi konten/);assert.throws(()=>transitionContentReview(createContentReviewRecord(),{action:"submit",actor:author,at:"invalid"}),/Identitas/);});

test("new project revision invalidates approval, publication and reviewer assignment with audit history",()=>{
 let r=createContentReviewRecord(3);
 r=transitionContentReview(r,cmd("submit",author));
 r=transitionContentReview(r,cmd("assign",admin,{assigneeId:reviewer.id}));
 r=transitionContentReview(r,cmd("approve",reviewer));
 r=transitionContentReview(r,cmd("publish",admin));
 const next=invalidateContentReviewForRevision(r,4,"2026-12-24T01:00:00.000Z");
 assert.equal(next.status,"draft");
 assert.equal(next.contentVersion,4);
 assert.equal(next.approvedVersion,null);
 assert.equal(next.published,false);
 assert.equal(next.assignedReviewerId,null);
 assert.equal(next.history.at(-1).action,"revision_invalidated");
 assert.throws(()=>assertLearnerPublicationAllowed(next),/ditolak/);
 assert.throws(()=>invalidateContentReviewForRevision(next,4,"2026-12-24T01:00:00.000Z"),/tidak valid/);
});
