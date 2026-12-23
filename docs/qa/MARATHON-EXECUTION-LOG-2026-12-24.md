## Exact-head CI closeout — 24 December 2026 (final documentation snapshot)

**Repository:** `koenbroto25/edu3d-studio`  
**Branch:** `main`  
**Exact HEAD validated:** `c5e128d14035e0f1514a5a6a3883edcd3f9c0174`  
**CI #2109:** [run 51434685719](https://github.com/koenbroto25/edu3d-studio/actions/runs/51434685719) — **SUCCESS, 4/4 jobs** on the exact HEAD above.

| Job / gate | Final result |
|---|---|
| validate | PASS — dependency security gate, API helper tests, W1 deterministic content-quality evidence, typecheck, build |
| video-render | PASS — renderer tests/typecheck/build; RV-03 MP4 and metadata; RV-04 audio MP4 and audio/video stream verification; render/frame evidence uploaded |
| browser-e2e | PASS — browser smoke and acceptance suite |
| release_scorecard | PASS — W1–W8 immutable evidence bundle generated; W9 release-readiness scorecard passed; exact-head evidence uploaded |

**CI artifacts and SHA-256**
- `validate-evidence`: `d9fe068579b9b3ac219d01125e35cc66d0ccbf05b152faf7748be40599ba1d04`
- `browser-evidence`: `5f0b7f730cdd9c1de1ae80be23b78f513f375833cffbc9b9a9643072be1ee839`
- `release-readiness-evidence`: `3ff1056bbad8f0a6dd35eb45fe767de78f64ee7d54aa1f9af387ab4718024d20`
- `rv-03-remotion-acceptance`: `eed02c30051805c926e62711c4c0db93c35f12ac5d20fc1906557732cdb528f6`
- `video-render-package-lock`: `e33c9f98ca7e8b544e0a56dfc8183ab3fdfd342e667ecdc1fca3d69ae4d5c1d3`

**Interpretation:** CI and W9 are fully green for exact HEAD `c5e128d...`. This proves the automated gates and uploaded evidence for that commit; it does not waive the remaining product, database, or physical-device acceptance gates.

### Remaining product closure gates (do not mark as passed)

- **PFA-01–PFA-04:** review, publication, membership provisioning, and authorization integration still require the separately authorized production schema migration, then DB-backed API and browser acceptance. Temporary-branch SQL checks are not production integration proof. No production migration or data mutation was performed.
- **PFA-05:** verify revision restore and cross-workspace snapshot protections on the final post-documentation SHA.
- **PFA-06:** static/offline package only; perform fresh-context download/reopen acceptance. This release does not provide authenticated course assignments or server-side learner progress; downloaded copies cannot be remotely revoked.
- **PFA-07:** perform fresh-context offline scene reopen, responsive/touch acceptance, and physical WebGL-capable device/browser verification. CI browser tests do not replace physical-device evidence.
- **Release disposition:** `CI=PASS`, `W9=PASS`, `PRODUCT=ACCEPTANCE_PENDING`, `CONTENT=CONTINUOUS_REVIEW`, `DEPLOYMENT=NOT_DEPLOYED`.

**Operational boundaries:** no production Neon migration/data mutation, Vercel deployment, production Blob mutation, live worker activation, paid provider call, OAuth publication, or external publishing was performed. Keep these controls unchanged unless separately authorized.
 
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
