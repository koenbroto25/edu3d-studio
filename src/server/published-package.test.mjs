import test from "node:test";
import assert from "node:assert/strict";
import { createProjectManifest } from "../domain/project-manifest.ts";
import { buildPublishedProjectFiles } from "./published-package.ts";
test("builds learner-safe static package files and local progress runtime",async()=>{
 const manifest=createProjectManifest({title:"Published lesson",brief:"Approved lesson"});
 const files=await buildPublishedProjectFiles(manifest);
 assert.ok(typeof files["index.html"]==="string");
 assert.ok(typeof files["README.txt"]==="string");
 assert.match(String(files["index.html"]),/Published lesson/);
 assert.doesNotMatch(String(files["index.html"]),/correctAnswer|data-answer|data-explanation/);
});
test("rejects invalid project manifests before package generation",async()=>{
 const manifest=createProjectManifest({title:"Invalid",brief:"Invalid"});
 manifest.revision=0;
 await assert.rejects(()=>buildPublishedProjectFiles(manifest),/tidak valid/);
});
