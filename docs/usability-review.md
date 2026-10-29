# Full-site usability review

Reviewed locally on 2026-10-29 after the first [design refresh](design-refresh.md). The full route set, active board workflows and account states were revisited in an actual browser.

## Changes from this review

| Area | Improvement |
| --- | --- |
| Navigation | Desktop `Yana` menu exposes guides, educational games, analysis, tournaments and glossary. Active states, menu dismissal and mobile drawer navigation are consistent. |
| Search | Shared clearable fields in library, guides, glossary and player search. Arrow keys and Enter work in global search. Pending searches do not show results for the previous query. |
| Filters | Guide/glossary queries are URL-backed. Invalid filters fall back safely; empty states offer a reset. Library badge counts follow the query and preserve private saved-state filtering. |
| Board entry | Opening an attempt from the bottom of the mobile game catalog now resets scrolling and focuses the main content. Query changes that identify a new run, attempt or analysis source also position the workspace correctly. |
| Analysis | Moving or replaying to a different position cancels an in-flight analysis. Old engine lines cannot appear on the new board. Source games load with an explicit pending state; cancelled source requests cannot overwrite later navigation. |
| Educational games | A delayed initial GET cannot rewind a newer answer. Records are keyed by the current learner; unavailable records show loading/error states rather than invented zeroes. |
| Player profiles | Klassik, Rapid and Blits cards select their actual monthly FIDE history. The chart, axis and accessible label follow the selected discipline. |
| Tables | Named scroll regions, keyboard access and an overflow hint for results, standings and monthly ratings. Monthly history has a bounded viewport and sticky headings. |
| Long names | Profile headings wrap; game names truncate; race cards constrain their grid columns and provide the full name as a title. Long names do not widen the page. |
| Recovery | Reading and catalog data have an inline retry action that preserves filters. Aborted requests are ignored, old request data is cleared and network/404 messages are written for learners. A missing tournament no longer leaves a permanent loading skeleton. |
| Typography and status | Cleaner page headings, concise first-name greetings, actual lesson/player/game browser titles, subdued themed alerts, explicit password visibility state and email input semantics. |

Reusable controls live in `shared/SearchField.tsx`, `shared/DataTable.tsx`, `shared/usePageTitle.ts` and the revised `useResource.ts`. No new runtime dependency was added. This pass did not change database models or the sourced chess archive.

## Issues reproduced and resolved

The mobile endgame card originally opened with `scrollY=879` and the board roughly 479 px above the viewport. Resetting only in a layout effect was insufficient because browser anchoring could restore the old position. The final implementation resets after layout, focuses the main landmark without scrolling and disables anchoring within the main container. The same workflow then opened at `scrollY=0` with the board visible.

A permitted long display name made a race page 479 px wide in a 375 px viewport. Constrained grid columns and ellipsis fixed the overflow. The actual race was then checked at widths 320, 375, 768 and 1440 before both participants finished.

Native Stockfish responses were deliberately held while the learner played a new move. Releasing the older response did not display stale lines; a fresh analysis of the new position returned three lines successfully.

## Executed verification

- `scripts/verify.ps1`: Ruff checks, **70 Django tests**, production settings checks, **22 frontend tests**, dependency audit with zero reported vulnerabilities and a production build passed. After the final localized 404 copy change, frontend tests and the build passed again.
- **88 layout/navigation cases** passed: 20 route cases in two themes at widths 375 and 1440, plus header checks at 320, 375, 768, 1024, 1051, 1100, 1280 and 1440. Page overflow, header overflow, header overlap, unexpected error alerts and JavaScript errors were checked.
- Global search worked with Arrow/Enter; guide and glossary queries persisted through reloads; all reset/clear actions worked. A book and guide remained saved after guest registration, together with the completed first lesson and the same user identity.
- Each FIDE chart's latest point was compared to the actual API history. The monthly table scrolled through keyboard input.
- Simulated library HTTP 503 recovered through the inline retry while retaining the query. Missing guide/tournament pages showed usable errors; the tournament stopped loading.
- Two browser profiles joined and finalized a one-round tournament. They also shared a race board and finished through the UI. Long-name account layouts were checked down to 320 px.
- All six drills were exercised: coordinates 10/10, shortest knight route 100, hanging pieces 6/6, memory 5/5, sourced move guessing completed and the rook mission received a native engine reply.
- The compiled frontend was served on port 4186. Its search/facet counts, navigation, localized missing-data states, mobile board entry, Storm timer/finish, rating selector and browser title passed smoke checks.

Local browser scripts and screenshots are ignored artifacts under `output/playwright/`. The `v3-before-*` and `v3-after-*` files record this review. No public deployment or remote CI execution is claimed.

The two profiles created for this review and their fixtures were removed after an SQLite backup. Existing account IDs and all seeded content counts were checked and preserved. The temporary compiled preview was stopped; the regular app/API on ports 5186/8026 remains healthy. The backup is under ignored `output/qa-usability-before-cleanup-*.sqlite3`.
