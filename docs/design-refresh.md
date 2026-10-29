# Rokirovka design and content refresh

Implemented and verified locally on 2026-10-29, following the initial delivery. The refresh covers the full public site and the active learning, training, game, race, tournament and account states.

The following full-site pass is recorded in [usability-review.md](usability-review.md), including additional workflow fixes and updated verification counts.

## Design and architecture

The visual system uses forest green, soft stone surfaces, restrained borders, Manrope headings and DM Sans text. Fonts are bundled locally. Article text has a wider line height; CSS metadata is at least 12 px. Controls, focus indicators, loading, empty and error states share the same theme. Light and dark palettes also set the native browser color scheme.

The Windows Documents projects were inspected read-only for established patterns:

| Local reference | Pattern adapted for Rokirovka |
| --- | --- |
| `KEPScience/frontend/src/app/Layout.tsx` and `theme.ts` | Small layout shell, separate header/search, theme organization and recoverable route errors |
| `cp_uz/frontend/src/app/theme/theme-config.ts` and `theme-overrides.ts` | Shared palette and typography with centralized component overrides |
| `Deenly.uz/frontend/src/modules/auth/ui/pages/LoginPage/LoginPage.tsx` and shared scrollbar styles | Dedicated authentication pages, guarded return paths and soft scrollbar treatment |

No sibling project was modified. Rokirovka keeps its own domain modules, content, visual identity and chess workflows.

`app/theme` owns palettes and MUI overrides; `app/providers` owns appearance; `app/layouts` owns the header and search. Styles are split into foundation, shell and domain files. Auth routes sit outside the main site layout. Lazy route failures have a working reload action, including on auth pages.

## Page review

| Area | Result |
| --- | --- |
| Header and footer | Rook wordmark, icons on navigation/actions, active state, profile menu, Ctrl K search and mobile drawer. Header has no scrolling container. |
| Home | Clear learning entry points, an interactive mate sample, actual content counts, next lesson, reading and Uzbekistan previews. The sample is labeled as an educational example. |
| Learning | Six-stage navigation, progress, expandable lesson groups, stage-aware next lesson, mobile stage selector, previous/next lesson links and a shortcut to board practice. |
| Puzzles | Compact mode selection, clear theme controls, concise instructions, solution replay and related reading. Storm/race time is visible above the board on mobile. |
| Play and analysis | Consistent setup, readable player/clock and move panels, focused board workspace, PGN/FEN import and native engine analysis. Registered play returns to the selected rated mode after authentication. |
| Races and tournaments | Mobile standings and shared lobby states. A started race uses a compact heading, preserving room for the board. |
| Library | Book/video/interactive/guide/saved filters, author/title search, original cover interpretations, readable resource cards and persistent saves. |
| Guides | Full reader with chapters, sticky desktop contents, collapsible mobile contents, section anchors, reading progress, takeaways, practical links and related reading. |
| Educational games | Six distinct board previews, compact cards, actual persisted records, simpler opening memory positions and varied hanging-piece examples. |
| Uzbekistan | Searchable players, URL-backed season filter, compact event cards, dated source links and a readable rating chart with numerical axis and HTML date labels. |
| Dashboard | Actual progress, next unfinished lesson, daily goal, activity, reviews, history and profile settings. Server errors do not become fabricated zero statistics. |
| Authentication | Dedicated `/login` and `/register`, split desktop/mobile layouts, password visibility, validation, guest continuation, guest upgrade and guarded internal return paths. |

## Content

The current seed provides 30 lessons, 33 lesson exercises, 1,805 puzzles, 40 glossary terms and 20 library materials: eight original Uzbek guides plus seven books, two video sources and three free interactive resources.

The eight guides cover a first week, a 20-minute routine, pre-move questions, opening principles, game analysis, endgame calculation, time management and a first friendly tournament. Each has at least four substantial sections, three takeaways and practical internal links. External books open at their official sources; their copyrighted text is not copied into the site.

Guides have a published flag and administration support. Migration `academy/0003_guide` is applied locally. Seeding is idempotent. Guide bookmarks are private to the learner. Search accepts common keyboard apostrophe variants and book results open the matching library filter.

Memory starts with two simpler composed positions. Hanging-piece practice now includes rooks, bishops, knights, queens and protected decoys. All 15 unique composed FENs in the drill source were checked with python-chess; none were invalid.

## Verification

- `scripts/verify.ps1` passed: Ruff lint/format, 70 Django tests, production settings checks, npm audit with zero reported vulnerabilities, 20 frontend tests and a production build. After the final mobile timer markup change, frontend tests and the production build passed again.
- Migration consistency reported no pending model changes.
- Twenty public route cases were checked at widths 375 and 1440 in both themes: 80 combinations. Guest and registered navigation were also checked at 320, 375, 768, 1024 and 1440. A decorative home-page overflow found during testing was fixed and rechecked at all five widths. No outstanding page/header overflow was found.
- Guest lesson completion and a saved guide survived registration with the same account identity. Login, wrong-password feedback, logout, profile name/daily goal persistence and the return to rated play were exercised.
- Saved navigation closes its profile menu even when only the library query changes. Guide saves appear immediately in Saved. Search with a keyboard apostrophe, filtered book search, chapter anchors and persisted guide bookmarks worked.
- Two browser profiles joined a friend game, played e4/e5 and agreed a draw. A one-round tournament was created, joined, started and finalized after resignation. Both saw the results.
- Race participants shared the countdown and initial board; both finished through the UI. The final compact race view has one page heading and no mobile overflow.
- Practice, Storm, Streak and mistake review were started, revealed, replayed and finished. Keyboard underpromotion, PGN replay and three native Stockfish analysis lines worked.
- Coordinates finished at 10/10, the six-move knight route at 100, hanging pieces at 6/6 and memory at 5/5. Historical move guessing finished with source-linked feedback. The endgame mission recorded a real engine reply.
- Simulated 503 errors and recovery were checked for library, curriculum and dashboard. Missing guides/pages, empty search, invalid query fallback and failed lazy chunks on auth/games had usable recovery. No unexpected JavaScript errors occurred in successful flows.
- The compiled build was served on port 4186. Its standalone login, mobile guide contents/anchor and live Storm timer were exercised. The timer changed from 3:00 to 2:59 above the mobile board.

Broad repeated page reloads reached the local anonymous throttle once during the audit. Testing resumed after restarting the local development process; production throttle settings were not weakened.

Browser scripts and screenshots are local, ignored artifacts in `output/playwright/`. Useful screenshots include `redesign-home-1440-dark.png`, `redesign-home-375-light.png`, `redesign-register-1440-dark.png`, `redesign-reader-1440-dark.png`, `redesign-game-desktop.png`, `redesign-tournament-mobile.png`, `redesign-race-compact-mobile.png` and `redesign-production-storm-mobile.png`.

The two accounts created for this refresh and their game/race/tournament fixtures were removed after verification. Existing accounts and all seeded content were preserved. A recoverable SQLite snapshot remains under ignored `output/qa-design-before-cleanup-*.sqlite3`. The temporary production preview was stopped.

## Runtime scope

The normal local app remains on port 5186 with the API on 8026. This refresh does not claim a public deployment, a Docker/PostgreSQL runtime test or a remote CI run. Existing sourced archive coverage remains a curated selection; ratings and results retain their dates and source links.
