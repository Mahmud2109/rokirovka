# Learning, library and surface review

Pass started 2026-10-29, following the request to continue improving design and content. The later instruction to reduce borders, use more shadows and inspect the user's actual projects determines the final visual direction.

## Reference evidence

The projects were inspected without modifying them. Reference captures are under ignored `output/playwright/v8-reference-*`.

| Project | Evidence inspected | Applied principle |
| --- | --- | --- |
| KEPScience | Fully rendered home at port 5183; `frontend/src/app/design-system.css`, `card-surfaces.css`, theme and header sources | One radius/spacing scale, quiet surfaces, separate card/control/dialog elevations, hover depth |
| KuyLab | Rendered anonymous home at port 5174; `frontend/src/app/theme/index.tsx` and app styles | Breathing room, an actual interactive product preview, limited competing decoration |
| cp.uz | Rendered shell/home at port 8081; its content API showed an unavailable state; `frontend/src/app/theme/core/custom-shadows.ts` and learning-path source | Neutral text/page colors and layered shadows; purposeful learning paths |
| Deenly | `frontend/src/app/theme/core/custom-shadows.ts` and theme source; no rendered-page claim | Two-part card shadow, stronger overlay shadow, distinct light/dark treatment |

The relevant Codex chats were also inspected as context. No messages were sent to other chats, and no reference project's code or data was changed.

## Resulting interface

`surfaces.css` defines panel, control, hover, popover and dialog shadows in both themes. Most content cards, the header, board examples, study panels, archive cards and rating tables use elevation with no outer border. Menus, dialogs and outlined buttons follow the same system through the MUI theme. Inputs use a quiet surface and control shadow; their focused outline remains visible. Selected controls retain an inset accent, while table rows retain light separators.

The palette uses neutral page, text and card colors; green identifies chess actions and selected states. Cards use a 20-pixel radius with consistent spacing. The implementation leaves board coordinates, position legality, chart data and keyboard focus behavior intact.

- Home now exposes all six real curriculum stages and a direct recommendation based on saved lesson completion. The static count strip is useful navigation. Three official player portraits are ordered by the current classical rating, and reading recommendations cover rules, tactics and analysis. A failed curriculum request offers a working retry.
- The curriculum searches titles, summaries and stage names. Keyboard apostrophes match Uzbek text, query and stage coexist in the URL, clearing a query preserves the selected stage, and collapsing a section does not unexpectedly change the filter. Empty results do not imply completion.
- The library separates seven books, three interactive resources and two video sources. Book reading assignments remain visible alongside the actual author, language, level and official source. Local introductions connect the books to Uzbek guides. Guide rows remain visible for a single result at tablet width; the old last-child hiding rule no longer applies. Duplicate introductory sections were removed.
- Superseded home journey/stat styles were removed instead of keeping unused layouts. Source URLs, portrait credits and existing account mappings are preserved.

## New content

`special_moves.py` adds **Rokirovka, yo‘lakay olish va aylanish**, an original Uzbek guide referenced to article 3 of the [FIDE Laws of Chess](https://handbook.fide.com/chapter/e012023). Six original positions cover castling, an attacked transit square, immediate en passant, an en passant capture exposing the king, and queen/rook promotion alternatives. In the comparison position, choosing a queen causes stalemate; choosing a rook leaves a legal king move.

The two static diagrams display the side to move, orientation and analysis controls without an empty `0 / 0` replay. The other four examples have playable move sequences. A formative question explains the castling rule, and the guide is connected to the home, library, related reading and three glossary terms.

The current catalog contains **15 guides, 18 study positions (16 replayable and two static), 15 formative questions, 30 lessons and 60 glossary terms**. No commercial book text or invented historical game is reproduced. The existing library reading assignments remain original.

## Verification

- [x] `scripts/verify.ps1`: Ruff checks, 91 Django tests, production settings, zero reported dependency vulnerabilities, 39 frontend tests and production TypeScript/Vite build. Evidence: `output/v8-verification.txt`.
- [x] 35 browser workflow checks: home sample and progress, lesson search/filter/history, book/guide bookmarks and privacy, all six new study boards, selected-position analysis, quiz feedback, completion, empty/error/retry states. Evidence: `output/playwright/v8-flows-result.txt`.
- [x] Review 48 route/state variants at 320/768/1440 pixels in light/dark: 288 cases. Computed border/shadow checks identified three analysis panels with old shadow overrides; a targeted 12-case rerun passed after fixing them. All 30 lessons and 15 guides passed another 180 mobile/desktop theme cases. Reports: `v8-layout-result.txt`, `v8-analysis-fixed-result.txt`, `v8-content-result.txt`.
- [x] Anonymous header/ranking at seven widths × both themes: 14 cases passed. Eight desktop contact sheets and original phone/desktop captures were inspected. Six final public captures and the promotion comparison are under `v8-delivery-*`; no page errors were reported. The production build passed again after the final analysis-surface correction.
- [x] Back up and remove only isolated QA fixtures, retaining the existing account and all curated content.

The dedicated QA browser was closed before cleanup. A SQLite backup was made, then only guest 13 and its two games, one tournament, one race, training run, drill, reading bookmarks and lesson progress were removed. Guards checked the exact guest identity and participant ownership. Existing account 4, its lesson progress/bookmarks and all curated content counts were preserved. Evidence: `output/v8-qa-cleanup-result.txt`.

The follow-up request for a world historical-game collection and more Uzbek-player games is a separate content extension to this verified visual pass; the shared surface system applies to the new section as well.
