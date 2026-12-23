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
