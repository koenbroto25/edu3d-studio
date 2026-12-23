## Production migration & final code validation — 24 December 2026

**Repository:** `koenbroto25/edu3d-studio`  
**Branch:** `main`  
**Latest validated code HEAD:** `c3a21d1987e8e6a6b24e3fc324b7cc7fa4a9f447`  
**CI #2113:** [run 51438411326](https://github.com/koenbroto25/edu3d-studio/actions/runs/51438411326) — **SUCCESS, 4/4 jobs** on that exact code SHA.

| Job / gate | Result |
|---|---|
| validate | PASS — dependency/security checks, API helper tests, W1 evidence, typecheck and build |
| browser-e2e | PASS — Chromium install, application build and browser smoke/acceptance tests |
| video-render | PASS — renderer tests/typecheck/build, RV-03 MP4 and metadata, RV-04 audio/video stream verification |
| release_scorecard | PASS — W1–W8 exact-head evidence bundle and W9 scorecard PASS |

**CI evidence artifacts (run #2113)**
- `validate-evidence`: `9699ac4841803887770707ce2e274dc0edee741514ef7df465f66aef17d03f59`
- `browser-evidence`: `e2d6d6c8e98dd233d605fb7df686c66fad15ab3c619f43887a3e95d953e58af2`
- `release-readiness-evidence`: `e63d4ffa375801d9f36c343fdb475380e212111ec7d4b52e56d262916c5b2791`
- `rv-03-remotion-acceptance`: `a441b86cc97c64acdc9dbfc830fe627de8e57ac4f805fd36ffd9c410b6471eff`
- `video-render-package-lock`: `769daa90530648187aa9611fd3ff7108f035c163b710803e2358e993117e930a`

### Neon Production migration record

**Target:** project `lucky-block-98939555`, default branch `main` (`br-silent-math-bi6f2bam`), database `edu3d`, PostgreSQL 18.7. Both migrations were applied on 24 December 2026 in separate transactions.

| Migration | Executed SQL SHA-256 | Result |
|---|---|---|
| `20261223_001_content_review.sql` | `1c87b3fdbda95259e735c97cc7afb079252f6c55a761c82781e905f9212530d0` | PASS — reviewer role constraint, `content_reviews`, indexes, RLS enabled, PUBLIC privileges revoked |
| `20261224_001_membership_audit.sql` | `c861b9158879528656ea68f9d2c01eba47c58ae87ededf0ed030eec97e496b6d` | PASS — `workspace_membership_events`, index, RLS enabled, PUBLIC privileges revoked |

**Production DB integration smoke test:** PASS. Verified table/constraint definitions, insert/read/delete on both new tables, rejection of invalid approved-state data, and cleanup. Post-test counts: 1 workspace, 2 Neon Auth users, 1 existing membership, 0 content review rows, 0 membership audit rows. No test business rows remain.

### Security qualification — RLS enabled, enforcement hardening remains open

Both new tables have `relrowsecurity=true`, no RLS policies, and no PUBLIC table privileges. This is default-deny for roles that neither bypass RLS nor have explicit grants. However, the current API connection uses `edu3d_owner`, which has `BYPASSRLS=true`; `neon_service` also bypasses RLS. The API currently applies identity, role, workspace and resource checks in application code. **Do not describe the database as enforcing tenant isolation through RLS yet.** A least-privilege non-bypass application role, explicit workspace/user context propagation, policy definitions, and negative cross-workspace DB tests remain a required security-hardening gate. No broad owner-role attribute change was made.

### Product closure status

- **PFA-01 schema:** PASS — review and membership audit migrations are applied to Neon Production.
- **PFA-02 membership audit DB smoke:** PASS; authenticated API/browser lifecycle acceptance remains pending.
- **PFA-03 content review DB smoke:** PASS; authenticated API/browser review lifecycle acceptance remains pending.
- **PFA-04 authorization/RLS enforcement:** PARTIAL — RLS flags and PUBLIC revocations verified; policy/least-privilege enforcement remains open.
- **PFA-05:** revision restore and cross-workspace snapshot protection still require final post-change acceptance evidence.
- **PFA-06:** static/offline package only; fresh-context download/reopen acceptance remains pending. No authenticated course assignment or server-side learner progress; downloaded copies cannot be remotely revoked.
- **PFA-07:** fresh-context offline scene reopen, responsive/touch acceptance, and physical WebGL device/browser evidence remain pending.
- **Release disposition:** `CI=PASS`, `W9=PASS` for code HEAD above; `DB_MIGRATIONS=APPLIED`, `DB_SMOKE=PASS`, `RLS_ENFORCEMENT=HARDENING_PENDING`, `PRODUCT=ACCEPTANCE_PENDING`, `DEPLOYMENT=NOT_DEPLOYED`.

**Operational boundaries:** no Vercel deployment, production Blob mutation, live worker activation, paid provider call, OAuth publication, or external publishing was performed.  
 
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
