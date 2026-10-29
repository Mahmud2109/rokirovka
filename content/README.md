# Content provenance

The Uzbek lessons, composed teaching exercises and library descriptions are original Rokirovka content in `backend/apps/academy/seed_data.py`, `reading_data.py`, `study_data.py` and `reading_enrichment.py`. The catalog contains 30 lessons, 14 guides, 12 replayable study examples, 14 formative questions and 60 multilingual glossary entries. Guide questions are local learning aids and do not award lesson or puzzle credit.

The positions in the guides are composed teaching examples or common opening move sequences, not attributed historical games. Every line is checked with python-chess and its SAN notation is derived from the actual position. The distinction between mate and stalemate is tested on the final board states. Rules are referenced to the [FIDE Laws of Chess](https://handbook.fide.com/chapter/E012023); [Lichess practice](https://lichess.org/practice) is linked as further practice.

Book links lead to publishers or their lawful samples; the website does not reproduce commercial books. The library presents bibliographic entries and original reading assignments. Decorative book jackets and player illustrations were removed during the editorial review.

`puzzles-import.json` records the bounded import of the official Lichess CC0 database. Original CSV FEN precedes the opponent's first move; the importer applies that move and validates the entire remaining legal line. Playable answers always finish on the solver's turn. The full multi-gigabyte database is streamed, never fully downloaded.

`fide-import.json` records official player profile URLs and latest imported monthly periods. FIDE monthly ratings remain distinct from online puzzle/play ratings. Profiles and competition records use canonical FIDE IDs.

`candidates-2026-round14.pgn` is the original Lichess broadcast response from `https://lichess.org/api/broadcast/round/oBkeHnpi.pgn`, retrieved 2026-10-29. Only matching Uzbek-player games are imported. Comments and variations are stripped for the local replay. The broadcast's Date headers are inconsistent with Round 14; the local game date uses the verified final-round playing date, 2026-04-15. The original response remains unchanged for inspection. Official event sources are stored on each record.

The seasons archive is explicitly a curated selection, not an exhaustive registry. Missing scores or dates are not invented. Running seed commands updates the curated records without resetting accounts, attempts or progress.
