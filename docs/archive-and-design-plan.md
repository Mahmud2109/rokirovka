# Archive, ratings and design work

Goal opened and completed 2026-10-29. The source decisions, implementation details and verification evidence are recorded in [archive-ratings-design-review.md](archive-ratings-design-review.md).

- [x] Redesign Uzbekistan discovery: official player photos, searchable/sortable ratings by classical/rapid/blitz, useful season and event navigation.
- [x] Enrich every curated player profile: sourced photograph and credit, biographical facts, achievements with primary sources, rating history, verified Chess.com and personal Lichess accounts for all six players. No ownership was inferred from a similar username.
- [x] Research public world-rating sources. Implement Yana → Live reyting with classical/rapid/blitz, source/update times, meaningful sorting/filtering and honest distinctions between official monthly, FIDE expected and external live tournament estimates.
- [x] Compare KEPScience's actual source/rendered shell; refine shared typography, spacing, surfaces, navigation and per-page compositions. Review every route, including detail pages, games and forms, in both themes and mobile/desktop.
- [x] Verify source integration, failure/fallback behavior, account links, images, all affected backend/frontend tests and production build. Inspect real browser workflows and screenshots. Back up and remove only isolated QA fixtures; preserve the existing account and curated content.

Initial evidence: clean checkout at `5361c1f`; six player profiles currently use initials, three monthly FIDE series exist, no world ratings route. KEPScience source and local preview are available at `C:/Users/Asus/Documents/KEPScience` and port 5183. Existing app remains local on ports 5186/8026.
