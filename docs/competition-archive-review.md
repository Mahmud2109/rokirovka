# Competition archive expansion · 2026-10-30

The Uzbekistan seasons archive grew from four competitions and five results in three seasons to 24 competitions and 49 selected results in eight seasons. The content is stored in `content/events.json`, with event and result provenance plus separate schedule references where necessary.

| Season | Competitions | Selected results |
| --- | ---: | ---: |
| 2026 | 5 | 10 |
| 2025 | 5 | 14 |
| 2024 | 5 | 10 |
| 2023 | 5 | 11 |
| 2022 | 1 | 1 |
| 2021 | 1 | 1 |
| 2018 | 1 | 1 |
| 2004 | 1 | 1 |

Added coverage includes Abdusattorov's 2021 rapid world title and 2025 blitz silver, Khamdamova's 2023 U14 and 2024 U16 world titles, Vohidov's 2023 Asian title, the 2023 Asian Games individual and team medals, the 2024 Olympiad team and board medals, three UzChess Cups, the 2025 national championship, Qatar Masters, Prague, London and TePe Sigeman. The history now reaches the 2018 U16 team title and Kasimdzhanov's 2004 FIDE world title. All six existing profiles have individual competition history.

Sources are retained on every record. The main evidence is FIDE's results reporting, official organizer standings, national federations and organizer-uploaded Chess-Results tables. The 2024 UzChess Cup uses contemporary original reporting alongside its official schedule and FIDE's Challengers-winner confirmation. Summaries are short original Uzbek descriptions. Medal categories are explicit: a fourth-board gold is not presented as the team's final placing. Round-robin points, team match points and playoff scores are labelled separately. Unknown scores are left blank. Date ranges follow the source's full event/festival schedule, including ceremony or travel days where specified.

The results table now displays points or match scores beside the award, so entering both fields no longer hides one. Player histories show scores and sort by the event end date. Five existing game scores are linked to their 2004, 2021 and 2024 events, bringing the total number of event-linked games to 12; PGNs and study annotations are unchanged.

The season list supports combined year, event type and word-independent participant/tournament/location search. Queries are retained in the URL and survive reload. An empty result offers a full reset. Names without a local player profile, including Umida Omonova and Muhiddin Madaminov, are searchable through their result rows. Event pages return to the appropriate season.

`seed_archive --events-only` is the content update path for an existing installation. It validates the entire fixture before writes, rejects ambiguous subjects, duplicate slugs/results, invalid dates, ranks and insecure source URLs, and upserts only curated event/result records. The original four slugs and result identities remain stable. It does not remove unrelated archive entries. The full seed command continues to support fresh installations. The overview prefetches the expanded collection to keep database queries bounded.

Validation: 103 backend tests, 59 frontend tests, Ruff and the TypeScript/Vite production build passed. The local import ran twice with stable counts. A SQLite backup was taken first; fingerprints of every unrelated table, including profiles, rating histories, accounts, attempts, progress and PGN content, matched before and after. Browser review passed 55 layout checks and 11 workflows across all 24 event pages, participant/type/year filters, reload and empty-state reset, profile history and event-to-analysis navigation. A further 12 table checks covered 320, 375, 768 and 1440 px widths: long names retain readable columns, horizontal overflow stays inside the table and scrollable tables expose keyboard focus and the scroll hint. Screenshots and the import verification report are under ignored `output/`.
