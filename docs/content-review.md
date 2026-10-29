# Content and editorial review

Reviewed locally on 2026-10-29. This pass expands the learning material and responds to the request to remove generic marketing copy and decorative UI that made the site feel templated.

## Learning material

- Six new Uzbek guides cover notation/PGN/FEN, tactical motifs, pawn structures, king-and-pawn endings, rook endings and mate/stalemate/draw rules. The catalog now has **14 guides**.
- **12 replayable teaching examples** include a fork, an absolute pin, opening development, isolated pawns, opposition, pawn races and the different results of two queen moves. Every move and SAN label is validated with python-chess.
- Each guide has a short formative question with answer feedback: **14 questions** in total. These work without an account and do not grant lesson or puzzle credit.
- All **30 lessons** have an additional topic-specific note about common mistakes and independent practice. Existing exercise identifiers, order and answers are preserved.
- The glossary now has **60 Uzbek/English/Russian entries**, with links to relevant guides. Hidden guides are not linked by the glossary.
- Six curriculum stages have practice routines and readiness checkpoints. Puzzle themes explain what to look for and link to a companion guide. Topic selection is URL-backed and survives reloads and training restarts.
- Seven books have original reading assignments. Follow-up guide recommendations are curated by topic rather than returning the same first three entries everywhere.

Original content is in `study_data.py` and `reading_enrichment.py`, alongside the existing seed and reading data. Rule references point to the [FIDE Laws of Chess](https://handbook.fide.com/chapter/E012023); additional practical material links to [Lichess practice](https://lichess.org/practice). Publisher pages remain the sources for commercial books; their exercise collections are not reproduced.

## Editorial changes

| Area | Result |
| --- | --- |
| Home | Names the product directly: “Shaxmatni o‘zbekcha o‘rganing.” Section headings describe lessons, modes, guides and results. Removed decorative orbits, oversized counters and the decorative status dot. |
| Guide catalog | Compact text cards show the topic, title, description, reading time and available examples/questions. Removed the repeated abstract cover artwork. |
| Library | Bibliographic entries show author, language, level, reading task and official source. Removed simulated book jackets and the staged book illustration. Full descriptions are readable. |
| Player pages | Compact initials, names, titles, rating periods and source links replace large chess-piece illustrations. Rating history and result links remain functional. |
| Auth | Form headings name the action. The side panel explains saved lessons, reading and results. Removed the decorative chess scene and promotional assurance line. |
| Other pages | Roadmap stage names, dashboard, games, analysis, race and tournament copy describe their actual purpose. Removed repeated motivational slogans and sparkle icons. |

The shared board, learning positions, account flows, sourced archive and rating series are preserved. Unused decorative CSS was removed rather than left hidden. The change introduces no dependency or database migration.

## Verification

- Final `scripts/verify.ps1` passed: Ruff lint/format, **79 Django tests**, production settings checks, **26 frontend tests**, dependency audit with zero reported vulnerabilities and a production build.
- **160 final browser layout/navigation cases** passed: 26 content routes in both themes at 375/1440 px, ten learning routes at 320/768 px in both themes, eight header widths and both auth forms in both themes/sizes. Checks covered overflow, header overlap, a single page heading, unexpected error alerts and JavaScript errors.
- All 14 guide questions were exercised with incorrect and correct answers. **65 intermediate board states** were compared with independently generated python-chess positions. Every example's analysis link matched its current replay cursor.
- Reading, example replay and questions worked anonymously. Saving a new guide created an isolated guest profile and survived reload. Glossary links, stage companion guides, all seven reading assignments and URL-backed puzzle topic selection were exercised.
- After the editorial changes, **18 targeted action checks passed** for the teaching board, compact guide navigation, self-check feedback, analysis deep links, book saving, player rating selectors, puzzle completion/restart and auth controls. Screenshots were inspected at desktop and 320 px widths.

SQLite backups precede content seeding. Existing account data, lesson progress, bookmarks, games, training runs, exercise IDs and existing content IDs were compared before and after import and preserved. QA artifacts and backups are ignored under `output/`; no public deployment is claimed.

The isolated QA profile was removed after a further SQLite backup. Account ID 4 and all content counts were preserved: 30 lessons, 14 guides, 12 external resources, 60 terms, 1805 puzzles, 6 players, 4 sourced events, 1 replayable master game and 144 rating snapshots.
