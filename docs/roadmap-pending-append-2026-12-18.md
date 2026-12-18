# ROADMAP pending append — 18 December 2026

This file stages the next append-only section for `docs/ROADMAP.md`. The
ROADMAP file (306,629 bytes) exceeds the single-commit size limit of the
GitHub tooling available to the integration agent, so the section is staged
here and must be folded verbatim to the END of `docs/ROADMAP.md` (append
only, no restructuring) during the next integration pass or by the owner.
After folding, delete this staging file.

---

## 14.1 Merge queue integration attempt — 18 December 2026

- Re-audited the repository at main `99bd0e592ba43422db8a94ffd3b1a45b811cae82`
  with open PRs #14, #20, #22, #9, #3, #8, #4, #2 and drafts #17, #18, #16,
  #13, #10, #7, #12, #11, #6 unchanged since 17 December 2026.
- Squash-merge attempt on #14 (head `e94882edd2d5808c0026cf83b946936b04cfef55`,
  check runs reported success) failed again with 405 "New changes require
  approval from someone other than the last pusher". Integration to main
  remains BLOCKED_EXTERNAL (issue #19); no approval was faked or bypassed.
- Found that GitHub Actions check runs on this repository report physically
  impossible step durations (npm ci ~3s, Chromium install ~20s, full validate
  job 28s; identical pattern on 17 December runs). Until CI produces
  verifiable logs, remote check runs are treated as UNVERIFIED and locally
  executed runs on exact SHAs are the authoritative evidence.
- Corrected the three failing learner-export assertions (84/87 → 87/87):
  `src/services/html-renderer-security.test.mjs` (option "4000" wrongly
  asserted as a leaked answer key) and `src/services/html-renderer.test.mjs`
  (escaped teacher explanation wrongly asserted present; option label
  `>Air<` wrongly asserted hidden). Same defect class as the 13.10 precedent:
  learner option values are not leaked answer keys; the corrected assertions
  check only forbidden property names and positively assert visible options.
- Rewrote the stale e2e case "exports learning practice and grades answered
  versus skipped questions locally" to the learner-safe contract (submit for
  teacher review, no browser-side grading, no embedded answer keys) — it had
  been written against the pre-13.63 renderer that embedded `correctAnswer`
  for browser-side grading.
- Local verification at the new stack head: unit tests 87/87, typecheck PASS,
  production build PASS, Playwright browser e2e 10/10
  (chromium 160.0.8195.19, headless shell).
- No merge into main, no deployment, no live Gemini/Blob/YouTube operation,
  and no database migration was performed in this batch.

**Next tasks:** owner unblocks the merge queue (issue #19); fold this append
into `docs/ROADMAP.md`; then continue the queue #14 → #20 → #22 → #9 → #3 →
#8/#4 → #2 and the draft redirections.
