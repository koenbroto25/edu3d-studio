## Exact-head CI closeout — 24 December 2026

**Verified branch:** `main`  
**Verified HEAD:** `c9c5b35d0fa9a314064ca8b31703c41067f15034`  
**CI #2103:** [run 51383090021](https://github.com/koenbroto25/edu3d-studio/actions/runs/51383090021) — **SUCCESS, 4/4 jobs**: validate, video-render, browser-e2e, release_scorecard.  
**CI #2101:** [run 51381876992](https://github.com/koenbroto25/edu3d-studio/actions/runs/51381876992) — **SUCCESS, 4/4 jobs**. Browser acceptance is 20/20; validate includes 288 unit/helper tests plus typecheck/build; video-render completed MP4 metadata and audio/video stream verification; release scorecard completed W9 and uploaded the exact-head evidence bundle.  
**CI #2102:** [run 51382735868](https://github.com/koenbroto25/edu3d-studio/actions/runs/51382735868) — **CANCELLED**, superseded by #2103. This is not a failed validation of final HEAD.

### Evidence artifacts from CI #2103

- `validate-evidence` — SHA-256 `d8ed2c6cd79bd427bf9e11908e19cef806a10b7628166347293b83e243bdb2dd`.
- `browser-evidence` — SHA-256 `ec0a9f353102818f98a5fe866c07b0e33b6edeca8eb43a479105bef4eabf49b1`.
- `rv-03-remotion-acceptance` — SHA-256 `0f3c151905acf9fdaf5f0c1da320da3a66728041e3fab9e61963fe521151c727`.
- `release-readiness-evidence` — SHA-256 `15fdb3a764f1d80fb1b3e8094f63bec667d25da22cea6cb2ecb6bbebf18ab6ab`.

**Technical CI disposition:** `W9=PASS` for this exact HEAD. The W9 result is a technical release-readiness scorecard, not a waiver of product acceptance requirements.

### Product acceptance remains gated

Keep `PRODUCT=ACCEPTANCE_PENDING`, `CONTENT=CONTINUOUS_REVIEW`, and `DEPLOYMENT=NOT_DEPLOYED`. PFA-01–PFA-04 still require separately authorized production schema application and DB-backed/API/browser acceptance; no production migration was applied. PFA-06 is static/offline delivery only, not an authenticated LMS. PFA-07 still requires fresh-context offline reopen, responsive/touch acceptance and physical WebGL-device evidence. Do not claim product 100% or production-ready until those gates have verifiable evidence.

**Safety boundary unchanged:** no production Neon migration/data mutation, Vercel deployment, production Blob mutation, live worker activation, paid provider call, OAuth publication or external publishing was performed.
 
---

# Marathon 69 execution log — Edu3D Studio — 24 December 2026

Repository: `koenbroto25/edu3d-studio`  
Branch: `main`  
Code checkpoint before documentation freeze: `e4e70c0ced823b32141f5d07fecb518bc63b379c`  
CI run #2095 / `51379551333`: queued at the time of this checkpoint; exact-head success not yet established.

## Change sets

- `2876714`: role capability boundary, core API capability guards and authorization tests.
- `215d61c`: durable review API and revision invalidation helper.
- `ce7cc1c`: approver identity preservation across publication transitions.
- `1a240c5`: owner-level resource isolation for project, asset and job routes.
- `bfe6b93`: role-scoped review queue UI.
- `320a472`: Admin membership provisioning API and audit migration.
- `a8b5486`: Admin membership provisioning UI.
- `914da2c`: checksummed portable scene JSON, GLB embedding and Blob URL reopen path.
- `e932666`: package bounds and membership safeguards.
- `8b7ca00`: approved-only static learner package route and ZIP32 writer.
- `e4e70c0`: publication/package isolation hardening and UI download action.

## Verification

- CI #2085 / run `51376347489`: SUCCESS 4/4 on `287671466be84d6a76cc6e6a8c2ac899c7b19019`.
- CI #2088 / run `51376933698`: SUCCESS 4/4 on `1a240c53152a1d2819d14ec5380ecacb0f32cbc9`.
- CI #2091 / run `51377854289`: validate PASS; video-render PASS; browser-e2e still in progress at the last inspection on the earlier SHA `a8b54863c8abc5f181f10b65cabefc5a14cce8eb`. It is not final-head evidence.
- CI #2095 / run `51379551333`: pending for code SHA `e4e70c0ced823b32141f5d07fecb518bc63b379c`; must be awaited.
- Added unit tests for role capability separation, author ownership isolation, revision invalidation, portable GLB checksum/tamper detection, offline asset-source loading and ZIP archive structure. These are included in the repository test command but are not claimed PASS until CI confirms.

## Neon migration checks — temporary branches only

- Prepared both source migrations together on a disposable Neon branch.
- Verified reviewer role constraint, content_reviews schema and RLS, membership audit table and RLS.
- Inserted a synthetic verified user on the temporary branch, provisioned reviewer membership, suspended it, and confirmed two audit events.
- Discarded the temporary branch after verification. No production/default branch migration or data mutation occurred.

## Remaining acceptance

- Exact-head CI and W9 must pass after final documentation commit.
- PFA-01–PFA-04 require database migration authorization and end-to-end acceptance; no production migration was applied.
- PFA-06 is scoped to static/offline export for this release wave, not an authenticated LMS. Progress is local; downloaded copies cannot be remotely revoked.
- PFA-07 still needs fresh-context offline reopen E2E, responsive/touch and real-device WebGL evidence.
- Content assurance remains continuous. Deployment remains NOT_DEPLOYED.

## Controls

No branch, PR, Vercel deployment, production Neon/Blob mutation, live worker activation, paid provider call or external publishing.


## CI remediation and latest checkpoint update

**Latest code/workflow SHA:** `4306c1a752cba878bc1cd2e31a8997d4a0ff5493`.

- CI #2091 browser failure: 17/18. Root cause: missing role in authenticated E2E fixtures plus governance components assuming arrays existed in empty API payloads. Corrected with explicit role fixtures, fail-closed unknown-role UI and array guards. Added E2E tests for unknown-role denial and Reviewer-only access.
- CI #2095 TypeScript failure: published-package route passed a RequestInfo/URL union to URL and Uint8Array<ArrayBufferLike> to Response. Corrected by normalizing URL source and copying bytes into ArrayBuffer.
- CI #2100: validate 288 PASS, typecheck/build PASS; browser E2E found 3 gizmo drag and 1 G04 journey regressions. Moved governance panels below editor.
- CI #2101 / run `51381876992`: validate PASS, 288 unit/helper tests; typecheck/build PASS; browser E2E 20/20 PASS. Video-render remains IN_PROGRESS at FFmpeg metadata-tools installation. Release scorecard waits.
- CI #2102 / run `51382735868`: queued with FFmpeg runner-preinstalled check and 180-second bounded fallback install.
- The temporary Neon schema/SQL verification described above succeeded; all temporary branches were discarded. Default/production Neon schema remains unchanged.
- Final docs commit and exact-head four-job CI/W9 are still required.
