# Training and analysis workflow review

Local improvement pass on 2026-10-29, following the [full-site usability review](usability-review.md).

## Learner-facing changes

- Puzzle actions follow the board on phones and tablets. Statistics and the solution remain available below them; the same controls occupy the sidebar on desktop. Finishing a run shows its actual solutions and mistakes.
- The profile offers the learner's latest available personal training run. Expired Storm runs, finished runs and race rooms do not appear in this continuation card. Timers continue on the server. Recent history links to the actual run or race room.
- A revealed or failed puzzle retains its failure feedback after a reload. Completed solutions link to analysis using the original puzzle position; active puzzles do not expose this link or future solution moves.
- The shared board highlights the previous move and a checked king. Puzzle metadata only identifies an already played canonical move; an accepted alternative checkmate does not highlight an unplayed solution move. Hidden memory boards suppress both kinds of cues.
- Analysis accepts FEN deep links and copies a link to the currently displayed position. It imports a local PGN file or pasted text and downloads the entire current main line as a PGN, independently of the replay cursor. Custom starts, black-to-move numbering, underpromotion, player names and results are preserved. Manual branches replace later moves.
- Arrow keys replay analysis moves without intercepting board-square navigation or text editing. PGN requests are cancelled when their source changes or the page unmounts. File size/length limits match the existing server parser.
- Completed lessons offer practice appropriate to their stage. Book cards offer an original Uzbek companion guide alongside the official source.

The change adds no dependency or database migration. The sourced archive and original lesson/guide content are unchanged.

## Executed verification

- `scripts/verify.ps1` passed: Ruff lint/format, **74 Django tests**, production settings checks, dependency audit with **zero reported vulnerabilities**, **26 frontend tests** and a production build. After the final move-numbering/icon/style adjustments, frontend tests and the production build passed again.
- **100 full-site layout/navigation cases** passed in a real browser: 21 content routes in light/dark at widths 375/1440, eight header widths and both account screens in both themes/sizes. Checks included page/header overflow, header overlap, unexpected error alerts and JavaScript errors.
- **20 additional layout cases** passed for active Storm, a profile with continuation, books, a completed lesson and linked analysis at widths 320/768, in both themes. Puzzle actions remained immediately below the board at 320 px.
- Eight training flow checks passed: mobile action placement, continuation of the same run, reload of revealed failure, the original FEN link, loading that position in analysis, removal of finished continuation and reopening completed history.
- Thirteen analysis/learning checks passed: actual PGN file upload, underpromotion, keyboard replay and focus isolation, previous-move highlight, a real download and reimport from the start cursor, clipboard sharing to a fresh page, invalid-FEN recovery, checked-king feedback, lesson-to-practice navigation and book-to-guide navigation.
- Five memory rounds hid piece labels and move/check colors before enabling the answer. The real workflow finished at **5/5**.

Browser scripts, reports, downloaded PGN and screenshots are ignored artifacts under `output/playwright/v4-*` and `output/playwright/review-v4-*`. Backend tests cover continuation ownership/expiry/completion, answer-state persistence and non-disclosure before race start. PGN tests cover complete-line export, custom starts, promotion, actual checkmate results and invalid FEN.

The isolated QA profile was removed after an SQLite backup. Existing account ID 4 and all seeded content counts were preserved. The cleanup script and backup are retained under ignored `output/qa-training-before-cleanup-*`. No public deployment or remote CI run is claimed.
