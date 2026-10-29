# Analysis variations review

Local improvement pass on 2026-10-29, following the [content review](content-review.md).

## Learner-facing changes

- Playing the next recorded move advances the replay cursor without deleting the rest of the game or changing its result. Playing an alternative creates a local continuation. **Asosiy davomga qaytish** restores the original moves, source headers, result and cursor. Further exploration keeps that first snapshot intact.
- Each Stockfish suggestion opens on the board at its first move. The whole suggested continuation is available through the move list and replay controls, with the same return action. Castling, en passant and underpromotion are validated by replaying legal moves from the original starting position.
- The board shows whose turn it is and marks an explored variation. **Joriy FEN** follows the displayed position and supports copying or selecting its text. Copy/import/export confirmations use a snackbar, so they do not shift the board.
- Replay controls include the first and last position. Arrow keys move one half-move; Home/End jump to the ends. Text editing, dialogs and board-square keyboard navigation keep their own controls. The active move scrolls inside the move list without moving the page.
- Engine results are associated with their complete FEN. Changing position cancels a pending request and hides results from other positions; returning to the last evaluated position can reuse its result. Opening another source clears the original-line snapshot.
- Long imported player names wrap within the board column. Previously, unbroken PGN names could stretch a 320 px page to 856 px. The replay controls and FEN field also fit narrow screens.

Variations and the last engine result live in the current page's memory. Reloading or leaving the page does not save a draft; PGN export retains the current complete continuation. Restoring a line before export retains the imported headers and result. No source game is updated. This pass adds no dependency, API endpoint or database migration.

## Executed verification

- `scripts/verify.ps1` passed: Ruff lint/format, **79 Django tests**, production settings checks, dependency audit with **zero reported vulnerabilities**, **32 frontend tests** and a production build. The final CSS overflow fix also passed a fresh TypeScript/production build.
- Six new unit tests cover retaining the original line, castling, en passant, black-to-move underpromotion, illegal moves and invalid cursors.
- **20 real-browser workflow checks** passed with no JavaScript errors. They exercised source restoration, actual PGN download/reimport and metadata, clipboard copying, stable success feedback, keyboard focus isolation, native Stockfish suggestions, two variation previews, cancellation of a delayed native-engine response, move-list scrolling and source changes. The archive game contained 64 half-moves.
- **32 layout cases** passed with no overflow, unexpected error alerts or JavaScript errors: engine results, an explored variation, long PGN names and an actual black underpromotion at widths 320, 375, 768 and 1440 in both themes. Promotion used the board's real piece-selection dialog and retained move number `42...`.
- Desktop and phone screenshots were inspected for the board, variation controls, engine rows and long names.

Browser scripts, reports, downloaded PGN and screenshots are ignored artifacts under `output/playwright/review-v6-*` and `output/playwright/v6-*`. The isolated QA guest was removed after an SQLite backup; existing account ID 4 and all seeded content counts were preserved. The cleanup script and backup remain under ignored `output/cleanup_analysis_qa.py` and `output/qa-analysis-before-cleanup-*`.
