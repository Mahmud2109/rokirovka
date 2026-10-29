# Mashhur partiyalar

Implemented 2026-10-30. The collection at `/master-games` contains 35 playable scores from 1851–2026. It includes 22 world games and 13 games involving Uzbek players. Each of the six existing player profiles now has at least two games; Sindarov–Yakubboev belongs to both profiles. The original Candidates 2026 draw remains available under its existing slug and analysis URL.

## Selection

The historical set includes Anderssen's Immortal and Evergreen games, Morphy's Opera game, Lasker–Bauer, Steinitz–Bardeleben, Rotlewi–Rubinstein, Capablanca–Marshall, Réti–Alekhine, Botvinnik–Capablanca, Donald Byrne–Fischer, Fischer–Spassky game 6, Karpov–Kasparov game 16, Kasparov–Topalov, Polgár–Anand and Carlsen–Karjakin's deciding rapid game.

The contemporary selection includes Gukesh–Carlsen at Norway Chess 2025, the 136-move Carlsen–Nepomniachtchi game, Ding's 2023 deciding rapid game, the Praggnanandhaa–Carlsen World Cup tiebreak, Ding–Gukesh game 14 and two games from the 2024 World Blitz knockout. Media notes explain the actual tournament context without inventing view counts, rankings or claims that the selection is exhaustive.

The Uzbek selection includes Abdusattorov's wins over Carlsen and Gukesh; Sindarov's World Cup final and semifinal; Yakubboev's wins over Donchenko and Sargissian; Vokhidov's wins over Carlsen and Sasikiran; Khamdamova's final two Girls U16 rounds; and Kasimdzhanov's classical and rapid wins in the 2004 final. Names are displayed in their established local/profile forms; FIDE tags preserve the canonical Uzbek identities. PGN ratings, where retained, are historical source values, not current profile ratings.

There are 22 classical, eight rapid, two blitz and three informal historical games. Unknown time controls of the nineteenth-century casual games are not labelled classical.

## Sources and historical fidelity

Modern scores mostly use the public Lichess broadcast exports. Khamdamova's records match FIDE ID 14210444. Their incorrect broadcast date of 2024-10-29 is replaced with the round 10/11 schedule dates, November 8/9; [O‘zA's report](https://uza.uz/en/posts/chess-afruza-hamdamova-is-a-two-time-world-champion_655341) and [FIDE's final report](https://www.fide.com/champions-crowned-at-36th-fide-world-youth-championship/) corroborate the tournament context. The analogous World Cup semifinal/final creation-date errors are corrected to November 23/26, 2025. Norway Chess round 6 uses June 1, 2025 from the broadcast round schedule and [contemporary coverage](https://www.chess.com/news/view/2025-norway-chess-round-6).

Kasimdzhanov's scores come from [The Chess Drum's contemporary final PGN](https://www.thechessdrum.net/tournaments/FideCh2004/games/FIDEfinals.pgn), with its [daily report](https://www.thechessdrum.net/tournaments/FideCh2004/round7.html) linked separately. World Blitz context is supported by [FIDE's final report](https://www.fide.com/world-blitz-championship-carlsen-nepomniachtchi-share-gold-ju-wenjun-triumphs-in-womens-blitz/), and Ding's rapid championship game by [FIDE's report](https://www.fide.com/ding-liren-crowned-world-champion/).

Older scores come from explicitly attributed public Lichess study chapters. They are not described as official broadcasts. For dates only known to the year, `date` is null and `year` is preserved; PGN uses `YYYY.??.??`. The Donald Byrne–Fischer chapter's creation date is not presented as its playing date. Its 1956 context is corroborated by the [contemporary Chess Life issue](https://uscf1-nyc1.aodhosting.com/CL-AND-CR-ALL/CL-ALL/1956/1956_11_2.pdf).

Steinitz–Bardeleben ends at 25.Rxh7+, consistent with the distinction drawn by the [FIDE museum](https://museum.fide.com/champions/wilhelm-steinitz) and [Edward Winter's source review](https://www.chesshistory.com/winter/extra/steinitzvonbardeleben.html). Carlsen–Karjakin ends at 50.Qh6+, as described in [Lichess's match report](https://lichess.org/@/lichess/blog/2016-wcc-tie-breaks-the-elegant-end/WECV-iQA). Neither replay inserts a subsequent demonstrated mate. Kasparov–Topalov ends at the played 44.Qa7. Source annotations, side variations and clock comments are stripped; all Uzbek summaries and questions are original.

## Product behavior

The page combines URL-persisted collection, era, format, topic, player, search and order filters with eight-game pagination. International names can be searched without accents, and Uzbek apostrophe variants are normalized. The modern shortcut selects games from 2001 onward. Each record opens the whole score from either move one or a curated study cursor, with sources and context in the analysis sidebar. Exploring a variation retains a return to the original line; the study-position button also restores that line before jumping back. Downloads preserve event, date, players and result.

The header's Yana menu, footer, homepage, player profiles, Uzbekistan preview and global search expose the new section. Uzbekistan previews six recent games and links to all thirteen; world games are excluded from that national preview.

When viewing a master game, the PGN/FEN import tools are collapsed so that the board, context and move list stay in focus. They remain available through a keyboard-accessible disclosure and open by default on the standalone analysis board. Importing a different PGN clears the old historical context.

The design uses the shared elevated surfaces from the reviewed KEPScience/cp.uz/Deenly projects: white or dark surfaces, layered shadows and restrained separators. No generated player pictures or decorative chess photography were added.

## Validation

The full local gate passes 96 Django tests and 44 frontend tests, Ruff, production-settings checks, dependency audit and production build. Regression checks cover legal replay, reachable study FENs, historical date precision, played-game boundaries, canonical player associations, modern formats, global search and rejection of invalid seed batches without partial writes. A before-migration SQLite backup is retained under ignored `output/`; learner accounts and progress are preserved.

The anonymous browser workflow verifies all 35 games at their starting, study and final positions, real variation recovery, three downloaded PGNs, combined filters, browser history, retry after HTTP 503, all six profiles, homepage links and global search. The final layout pass covers 161 route/width/theme cases, including every score at 320 px in dark mode, with no page overflow or JavaScript errors. Intentional horizontal table scrolling is checked separately: the last source column remains reachable without widening the page. The import disclosure and importing a new score were exercised. Full-size screenshots are retained in ignored `output/playwright/`.

A final replay review also fixed keeping the selected move visible after a viewport/font change, and resetting the move list when returning to the starting position. Twelve focused resize/replay cases pass, in addition to the desktop/mobile menu and localized-pagination checks.

Repeated anonymous QA reached the local 600/hour throttle. Restarting the owned local server cleared its in-memory test counters; no production limits were loosened and no learner account was created for this pass. All 14 protected account, play, training, lesson-progress and bookmark tables were compared with the before-migration backup and remained unchanged.
