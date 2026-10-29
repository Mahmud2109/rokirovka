# Focused gameplay and puzzle continuation

Reviewed on 2026-10-30 from `a2f79af`.

## Puzzle flow

Storm previously used the same manual “Keyingi puzzle” step as ordinary practice. Solving a puzzle displayed a full explanation above a separate action panel, which could push the next button below the viewport while the clock kept running.

- Storm and race now continue after 400 ms on success or 700 ms after a failed/skipped position. A partial correct line never advances. Storm's existing server-side ten-second penalty is preserved.
- Streak continues after success and stops on its first mistake. Daily remains a single puzzle.
- Practice and review continue after 1.2 seconds on success by default. A saved “Avtomatik keyingisi” switch permits manual study. Opening the solution pauses the transition; failed practice positions stay available for study.
- Timed sessions do not open an explanation or replay panel between puzzles. The solution remains available after the session ends.
- Auto-next timers are cleared on completion, navigation, review, network failure and clock expiry. A failed request leaves a visible recovery action. A synchronous request guard prevents duplicate moves/next actions.
- Timed puzzles no longer wait for an unrelated profile refresh per completion. The server remains authoritative for the score, deadline and puzzle solution.
- Restart begins the actual previous mode in one click, including history links whose URL omitted `mode`. It exposes errors in the current session instead of returning silently to setup.

## Playing layouts

Active puzzles, race rooms, six educational games and chess games share a compact MUI `FocusHeader`. Full site navigation and the footer return when leaving play. The toolbar retains a back link, the current activity, necessary actions and the theme control.

The board fits available desktop height. On phones, the timer sits directly above the board and the small score/action panel follows it. Narrow screens retain a visible skip/next action; short landscape views use compact player rows so both chess clocks remain visible. Rules and learning explanations open on request. Race standings sit beside the board.

Live chess notation is readable without entering replay accidentally. Finished games retain full replay. Educational-game results are centered; the board is unmounted at completion rather than hidden with CSS because the chessboard library measures its squares. This was verified with a real rook checkmate and reloading completed results.

Memory previews derive their initial countdown from the server response, so a new question cannot briefly show unlocked choices or a hidden position before the preview starts. The following question gets a fresh five-second preview.

## Verification

- 52 frontend tests passed, including eight continuation-policy cases. TypeScript and production build passed. Backend code and API contracts were not changed.
- Real browser/API workflows covered complete multi-move solutions, repeated auto-next, penalties, manual learning, persisted preferences, solution replay, a deliberately interrupted next request and recovery, stopping a pending transition, daily/Streak boundaries, shared race clocks, standings, expiry and restarting.
- Coordinates, knight tour, hanging-piece, grandmaster-choice and endgame drills were completed with real answers. Memory preview, answer submission and the next locked preview were checked. A local chess game reached checkmate, its replay was exercised, and Stockfish made a genuine reply. Cancelling resignation and restoring normal navigation were checked.
- A 196-case inventory checked activity routes, widths and themes. The board-height pass then checked 62 combinations across phone, tablet, desktop and short landscape sizes. Found narrow-screen and landscape issues were repaired; all 14 targeted rechecks passed, including timer visibility and both player clocks. Final expiry/restart and layout runs reported no JavaScript or React console errors.
- Browser reports and screenshots are in ignored `output/playwright/`. The expected failed network request was deliberately injected only into the QA guest's next-puzzle request.

Two named QA guests isolated all test writes. Their sessions, runs, drill attempts, races and games were removed after a database backup and ownership checks. Existing accounts and their learning/game data were compared before and after cleanup; curated content was retained.
