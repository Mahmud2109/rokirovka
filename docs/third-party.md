# Third-party components and data

- Django: BSD; Django REST Framework: BSD. Installed dependencies are declared in backend requirements.
- python-chess: GPL-3.0-or-later. https://github.com/niklasf/python-chess
- Stockfish: GPL-3.0. https://github.com/official-stockfish/Stockfish. The install command retains the release files and its license/source URL; the installed binary is excluded from Git. Container installations use their distribution's Stockfish package.
- React: MIT; MUI: MIT; react-chessboard: MIT; chess.js: BSD-2-Clause; Lucide: ISC. Installed frontend versions are pinned in package-lock.json.
- Manrope and DM Sans: SIL Open Font License, included through the font packages; source font license files ship with those packages.
- Lichess puzzle export: CC0-1.0, https://database.lichess.org/. Each imported puzzle retains its game source URL. Curated database manifests and snapshots are under content/.
- FIDE ratings and tournament results: factual data from linked official profiles and reports. Monthly periods and sources are retained. No player photographs or commercial book covers are copied.

Original lesson text, composed exercises, descriptions, SVG motifs and cover interpretations are authored for this project. Publisher and video links open the official external sources. Follow each dependency's license when distributing the application or its binaries.
