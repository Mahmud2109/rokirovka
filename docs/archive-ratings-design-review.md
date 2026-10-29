# Uzbekistan, ratings and design review

Implementation pass on 2026-10-29. The full requirement checklist is in [archive-and-design-plan.md](archive-and-design-plan.md).

The subsequent [learning and surface review](learning-and-surface-review.md) records the user's request for fewer borders and more shadows, the actual cross-project comparison and the updated shared appearance. The source and account verification below remains applicable.

## Sources and rating semantics

The [public FIDE top-list page](https://ratings.fide.com/top_lists.phtml?list=open&expected=show) publishes separate official monthly and `Show expected` columns. All six current lists (open/women × standard/rapid/blitz) were fetched successfully, with 100 players in each and real provisional changes present in every list. The adapter retains the published monthly cohort, FIDE IDs, federation, birth year, rating, expected rating/rank, period and retrieval time. It does not relabel monthly ratings as a per-game live feed.

FIDE's fixed public HTML responses are read by the server; no documented public global live JSON API was verified. The [Lichess API](https://lichess.org/api#tag/FIDE) does offer open FIDE player, history and search endpoints, sourced from FIDE's public downloads. Its online player ratings are separate from FIDE ratings. [2700chess](https://2700chess.com/faq) describes per-game live estimates; the application links to it for that coverage and does not bypass its access controls or depend on an undocumented private endpoint.

Runtime `/api/ratings/` caches each fixed FIDE list for 15 minutes. A conditional database update leases refresh work so simultaneous readers retain the last good list. Invalid/partial/duplicate responses, out-of-range ratings, network errors and older periods cannot replace a valid snapshot. A failed refresh retains its actual retrieval time, exposes a stale flag and backs off for five minutes. A first-load failure returns an explicit 503. `sync_world_ratings --export` refreshes the reproducible public snapshot; `seed_archive` initializes missing lists without overwriting a newer runtime list.

## Player and archive changes

- Six official FIDE portraits replace initials. Original JPEG/PNG bytes, source profile, publisher credit and checked date are retained in `content/player-profiles.json`. Profile pages show the photo source. The images are not generated likenesses.
- Discovery supports the three disciplines, rating/name order, Uzbek/international names and FIDE IDs. Search and selection stay in the URL. Seasons and replayable games have direct section links.
- Each profile has an original sourced introduction, birth year, international spelling, FIDE ID, dated milestones and source links. History supports six months, one year or all available months, with genuine calendar cutoffs, missing-value handling and a source table. The displayed peak and change describe the selected period, not the player's entire career.
- Every Chess.com account is linked by Chess.com's own player page and checked through [PubAPI](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it). The confirmed handles are ChessWarrior7197, Javokhir_Sindarov05, Aquarium76, Shield12, fariza2018 and Solingen2020.
- All six personal Lichess accounts are confirmed: Abdusattorov's ChessWarrior04 (club roster and current GM account), Sindarov's SindarovGM, Khamdamova's afruza_2009, Yakubboev's [yackobaby](https://lichess.org/api/user/yackobaby) and Kasimdzhanov's [Firuza](https://lichess.org/api/user/Firuza) (real names and GM/WGM titles in the public user API). Yakubboev's [named Lichess simul](https://lichess.org/simul/5hICY6Tk) corroborates his handle. Vokhidov's BMWHero appears beside his full name in the organizer's [Gran Canaria 2021 results, page 1, row 9](https://www.xadrezourense.com/clasificacion.general.gran.canaria.carnavales.2021.pdf#page=1), and its current Lichess account retains the GM title. All six profiles also link to the canonical Lichess FIDE card. The interface distinguishes these tournament cards from personal playing accounts.
- The world table at `/ratings`, reached from **Yana → Live reyting**, supports discipline, open/women, federation, name/ID search, provisional/official views and 25-row pagination. Filtering preserves the source rank. On phones the rank, player and rating fit the screen; the projected change sits under the rating. Uzbek month names are explicit, so browsers with incomplete `uz-UZ` locale data do not show `M10`.

## Design direction

KEPScience's source and running shell were inspected. Its content preview remained under a loading overlay, so only the rendered shell and actual styles/layout source were used as references. The borrowed principles are a compact bordered header, consistent typography/spacing, controlled surface depth and content-specific compositions. Rokirovka retains its chess board and evergreen accent.

The shared palette now uses neutral page/text surfaces in both themes, with green reserved for navigation and actions. The header is compact, repeated introductory category labels are removed, headings use one scale, cards use a shared radius/shadow and the footer uses direct navigation instead of slogans. The home headline wraps naturally. Archive cards use real portraits and rating data; profiles use a biography/history/sidebar structure; the world ranking uses a compact table. Learning, library, game, training, analysis, event and account routes inherit the same shell and surface system. Medal/result colors have separate dark-mode values, and falling rating values use a theme-aware color.

## Verification evidence

`scripts/verify.ps1` passed Ruff lint/format, **88 Django tests**, production settings checks, dependency audit with **zero reported vulnerabilities**, **39 frontend tests** and a production TypeScript/Vite build. After the last three Lichess identities were added, all **12 archive tests** passed again, including exact account-to-FIDE-ID assertions. `makemigrations --check --dry-run` reports no missing migrations; `git diff --check` passes.

Browser evidence is stored under ignored `output/playwright/`:

| Report | Coverage | Result |
| --- | --- | --- |
| `v7-layout-result.txt` | 41 route/state variants × desktop/mobile × light/dark, 164 cases | No layout failures or page errors |
| `v7-content-result.txt` | All 30 lessons and 14 guides × 320/1440 pixels × both themes, 176 cases | No layout failures or page errors |
| `v7-flows-result.txt` | 29 functional checks and 40 additional narrow layouts | All passed |
| `v7-narrow-fixed-result.txt` | Anonymous header/ranking at seven widths × both themes, 14 cases | All passed after fixing the 320-pixel login-button spacing |
| `v7-menu-result.txt` | Four navigation/search checks and six header widths | All passed |
| `v7-final-accounts-result.txt` | All six account mappings, source disclosures and portrait loads × 320/1440 pixels × both themes, 24 cases | All passed |
| `v7-delivery-result.txt` | Six clean final screenshots of archive, ranking, profile and games | No page errors; visually inspected |

These cover 424 layout/header cases, including repeated checks after fixes, plus the recorded interaction workflows. Functional checks exercise all six upstream rating lists, official/provisional values, pagination and search across all 100 rows, federation/season filters, rating-history periods, stale/503 recovery, Ctrl K search, desktop More/mobile drawer navigation and native Stockfish alternatives. Seven contact sheets covering the desktop routes and selected original desktop/phone captures were inspected visually. Mini-game previews now show complete upright boards; the obsolete generated-book-cover note was removed from the library.

The dedicated QA browser was closed before cleanup. A SQLite backup was created, then only guest account 12 and its two games, one tournament, one race and dependent training records were removed. Guards checked that no other player participated. Existing account 4 and every curated content count were preserved, including all six world-rating caches. Final frontend and health requests returned 200; the archive returns six verified personal Lichess accounts, and the women's rapid list returns 100 rows without a stale flag.

The implementation remains a local preview on ports 5186/8026. FIDE expected values depend on reports reaching FIDE, so instant inclusion of every finished tournament game is outside the source's guarantee. KEPScience's loading content was not represented as an inspected reference. No hosted deployment or domain purchase was performed.
