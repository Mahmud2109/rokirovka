# Rokirovka — implementation and verification

Completed locally on 2026-10-29. Scope: Uzbek beginner learning, literature, puzzle training/races, human and computer chess, educational games, personal progress, analysis and a sourced Uzbekistan seasons/results archive.

This is the initial delivery record. The subsequent typography, navigation, authentication, content and page redesign is recorded in [design-refresh.md](design-refresh.md), including the updated content and test counts.

## Delivery gates

| Area | Implemented and verified |
| --- | --- |
| Foundation | Django REST, SQLite persistence, PostgreSQL configuration, guests, registration/login/logout, guest upgrade, CSRF, profile preferences, React/TypeScript/MUI, search and light/dark themes |
| Learning | Six stages, 30 original Uzbek lessons, 33 legal board exercises, prerequisites, hints, completion, scheduled reviews and 24 glossary entries |
| Training | 1,800 Lichess CC0 puzzles plus five original examples; rated/themed/daily practice, mistakes review, Storm, Streak and shared 2–8-player races |
| Play | Real Stockfish with six levels, local play, friend invitations, registered matchmaking, authoritative clocks/turns/results, special moves, ratings, PGN import/export, FEN analysis and three engine lines |
| Tournaments | Registration, 1–5 rounds, 2–16 participants, pairings, color balancing, bye, standings, Buchholz and organizer advancement |
| Educational games | Coordinates, knight journey, memory, hanging pieces, historical move guessing and a playable rook endgame; server-computed persistent scores |
| Library/archive | Seven books, two video sources, bookmarks, six canonical FIDE profiles, 144 monthly rating snapshots, three curated seasons, four sourced competitions and one replayable master game |
| Operations | Setup/start/stop/verify scripts, offline content seeds, admin, database health, production settings checks, Docker sources and GitHub Actions configuration |

The seasons archive is a curated selection. It does not claim every Uzbek player or competition. FIDE monthly ratings are dated and separate from this site's puzzle/playing ratings. See content/README.md and each record's source URL.

## Executed automated checks

The final ./scripts/verify.ps1 run passed:

- Ruff lint and formatting for all 60 Python source files.
- **65 Django tests**, including native Stockfish integration that completes and persists a rook-versus-king checkmate.
- Production settings validation with manage.py check --deploy, failing on warnings and using an ephemeral test secret.
- **10 frontend tests** under Vitest 4.1.12.
- TypeScript compilation and the Vite production build.
- Full npm dependency audit: **zero reported vulnerabilities** at verification time.

The migration consistency check reported no pending model changes. Tests cover CSRF and ownership, progress preservation, hidden answers, legal puzzle lines, scoring/clock authority, repeated submissions, special chess moves, ratings applied once, invitations/matchmaking, tournament advancement, six drills and content provenance.

Dependencies were reinstalled with npm ci from the final lockfile. Supported frontend runtime: Node 22 LTS (22.12+) or Node 24 LTS. This machine's Node 23.11 also executed tests/build, although Vitest identifies that odd-numbered release outside its declared support range.

## Real-browser verification

Playwright controlled the actual frontend/API. Independent browser contexts represented different users; successful gameplay flows used the real server.

- A guest completed the first lesson, then registered. The same identity and completed lesson remained.
- The dashboard recommended the next unfinished lesson instead of repeating the completed one.
- A computer game recorded e2e4 and a Stockfish reply. The compiled production frontend repeated this flow.
- Two registered users joined one friend game, played e4 e5, offered/accepted a draw and saw the same result.
- Registered matchmaking placed both users in the same rated game. Resignation appeared on both clients.
- Two race participants waited for a common start and received the same first puzzle. A solved Qxf8# appeared as one point on the other participant's scoreboard.
- A one-round tournament was created, joined, started, played and finished. Both users saw the same points, wins and Buchholz standings.
- Coordinates finished at 10/10, hanging pieces at 6/6 and memory at 5/5. Memory answers stayed disabled during preview; pieces disappeared before answers opened. Historical move guessing completed with source-linked feedback. The rook mission received a real engine reply. A legal six-move knight route finished and persisted its score.
- Keyboard selection and arrow navigation promoted a pawn to a knight. Mouse drag-and-drop recorded a legal move. The board has one roving keyboard entry point instead of nested draggable tab stops.
- PGN import/replay, three engine lines, video filtering, a saved book, global search and a player profile were exercised.
- **64 layout checks** covered 16 route/query cases at widths 375 and 1440 in both themes. No horizontal page overflow, unexpected error alerts, empty link targets or JavaScript errors were found. Mobile navigation closed after following a link.
- Simulated HTTP 503 and recovery, missing API/page routes, empty search, malformed PGN and invalid puzzle query parameters showed usable states without a JavaScript crash.

The production bundle was served on port 4186. A fresh guest completed a lesson, played Stockfish, replayed a master game and used dark mode. After stopping/restarting through the delivered scripts, its session, lesson and theme remained intact. API/database health and admin CSS returned HTTP 200 through the frontend proxy.

After verification, the three generated QA accounts and their game/race/tournament fixtures were removed. A recoverable SQLite snapshot remains under ignored output/qa-before-handoff-*.sqlite3. All seeded educational and archive content was preserved.

Screenshots and browser evidence are in ignored output/playwright/, including home desktop/mobile, dark player profiles, knight practice, tournament, analysis and the compiled dashboard. The normal app remains at http://127.0.0.1:5186.

## Improvement cycles

Testing led to these fixes:

- Corrected DRF/CSRF decorator order; checked anonymous and authenticated mutations.
- Recommended unfinished lessons; included finished games/drills in activity; added mistakes-based topic suggestions.
- Hid race positions until the common start, guarded early moves and synchronized initial boards.
- Removed piece click interception and quiz animation delays; hid memory pieces and accessible labels together.
- Added keyboard/promotion controls and accessible select names.
- Preserved endgame repetition history; persisted time-expired results even when a late move arrives.
- Advanced revisions for results/draw offers and rejected stale responses. Queue matching skips locked candidates; tournament clock updates lock games.
- Rejected null, fractional and malformed numeric settings as validation errors.
- Corrected local PGN labels, added tournament return navigation and cleared stale analysis errors/source labels.
- Replaced browser month placeholders with Uzbek names; added safe theme/query fallbacks.
- Made the Windows Vite watcher wait for writes, preventing transient empty-module caching during edits.
- Updated vulnerable development dependencies, added audit gates and verified final lockfile installation.

## Operational scope

Setup, normal start, stop and restart scripts were executed. Seeds preserve learner data. Start checks API/database and frontend and refuses ports owned by other applications. Processes launch hidden with project-specific paths. The repository supplies no administrator password.

Windows Stockfish 19 came from the official release and matched its published SHA-256:

3c8bf1f9ea66a09350a40df4f632288285ac206d99f33ab5842c408fc30b48a7

Docker is absent on this machine, so container builds and the PostgreSQL runtime were **not executed locally**. GitHub Actions configures SQLite/PostgreSQL backend tests and frontend checks; no remote CI run is claimed. No production domain was chosen/deployed or public-traffic load test performed. Hosting needs its own secrets, HTTPS, database backups and environment verification.
