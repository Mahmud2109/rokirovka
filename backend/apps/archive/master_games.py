"""Curated scores and original Uzbek study prompts, validated before seeding."""

import io
import json
from datetime import date

import chess.pgn
from django.db import transaction

from .models import MasterGame

TOPICS = {
    "development": "Rivojlanish",
    "attack": "Shohga hujum",
    "sacrifice": "Qurbonlik",
    "strategy": "Strategiya",
    "endgame": "Endshpil",
    "calculation": "Hisoblash",
}


def validate_record(record, players, events):
    stream = io.StringIO(record["pgn"])
    game = chess.pgn.read_game(stream)
    if not game or game.errors or chess.pgn.read_game(stream) is not None:
        raise ValueError(f"Invalid or multiple PGN scores: {record['slug']}")
    if game.board() != chess.Board() or game.headers.get("Result") not in {"1-0", "0-1", "1/2-1/2"}:
        raise ValueError(f"A complete standard game is required: {record['slug']}")
    for key in ["white", "black", "result"]:
        if record[key] != game.headers[key.title()]:
            raise ValueError(f"PGN {key} disagrees with metadata: {record['slug']}")
    year = record["year"]
    played = date.fromisoformat(record["date"]) if record.get("date") else None
    expected_date = played.strftime("%Y.%m.%d") if played else f"{year}.??.??"
    if not 1800 <= year <= 2100 or (played and played.year != year) or game.headers["Date"] != expected_date:
        raise ValueError(f"PGN date disagrees with display date: {record['slug']}")
    details = dict(record["details"])
    if not details.get("title") or not details.get("question") or not details.get("source_label"):
        raise ValueError(f"Missing study context: {record['slug']}")
    if not set(details.get("topics", [])).issubset(TOPICS):
        raise ValueError(f"Unknown study topic: {record['slug']}")
    if details.get("speed") not in {"classical", "rapid", "blitz", "casual"}:
        raise ValueError(f"Unknown game format: {record['slug']}")
    moves = list(game.mainline_moves())
    focus = details["focus_ply"]
    if not isinstance(focus, int) or not 0 <= focus < len(moves):
        raise ValueError(f"Study position is outside the score: {record['slug']}")
    board = game.board()
    for move in moves[:focus]:
        board.push(move)
    details.update(focus_fen=board.fen(), ply_count=len(moves))
    by_fide = {p.fide_id: p for p in players.values()}
    fide_ids = set(record.get("player_fide_ids", []))
    score_ids = {game.headers.get("WhiteFideId"), game.headers.get("BlackFideId")}
    if not fide_ids.issubset(by_fide) or not fide_ids.issubset(score_ids):
        raise ValueError(f"Unknown or mismatched Uzbek player: {record['slug']}")
    if (score_ids & by_fide.keys()) != fide_ids:
        raise ValueError(f"Missing Uzbek player association: {record['slug']}")
    event_slug = record.get("event_slug")
    if event_slug and event_slug not in events:
        raise ValueError(f"Unknown event: {event_slug}")
    if not record["source_url"].startswith("https://"):
        raise ValueError(f"A source is required: {record['slug']}")
    return {
        "white": record["white"],
        "black": record["black"],
        "date": played,
        "year": year,
        "result": record["result"],
        "pgn": record["pgn"],
        "summary": record["summary"],
        "source_url": record["source_url"],
        "event": events.get(event_slug),
        "details": details,
    }, [by_fide[value] for value in sorted(fide_ids)]


@transaction.atomic
def seed_master_games(path, players, events):
    records = json.loads(path.read_text(encoding="utf-8"))
    slugs = [record["slug"] for record in records]
    if len(slugs) != len(set(slugs)):
        raise ValueError("Duplicate curated game slug.")
    # Validate the entire fixture before changing any stored score.
    validated = [(r["slug"], *validate_record(r, players, events)) for r in records]
    for slug, defaults, matched in validated:
        game, _ = MasterGame.objects.update_or_create(slug=slug, defaults=defaults)
        game.players.set(matched)
    return len(validated)
