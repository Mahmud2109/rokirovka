"""Sourced competition results, kept separate from player and rating imports."""

import json
from datetime import date

from django.core.exceptions import ValidationError
from django.core.validators import URLValidator, validate_slug
from django.db import transaction
from django.utils import timezone

from .models import Event, MasterGame, Result, Season


def validate_competitions(records, players):
    """Validate the complete collection before touching the archive."""
    if not isinstance(records, list) or not records:
        raise ValueError("Competition collection must be a non-empty list.")
    source_validator = URLValidator(schemes=["https"])
    validated, slugs = [], set()
    for record in records:
        if not isinstance(record, dict):
            raise ValueError("Competition record must be an object.")
        try:
            slug = record["slug"]
            validate_slug(slug)
            if slug in slugs:
                raise ValueError(f"Duplicate competition slug: {slug}")
            slugs.add(slug)
            values = {key: record[key] for key in ("title", "kind", "location", "summary", "source_url")}
            for key, value in values.items():
                field = Event._meta.get_field(key)
                if not isinstance(value, str) or not value.strip():
                    raise ValueError(f"Missing competition {key}: {slug}")
                if field.max_length and len(value) > field.max_length:
                    raise ValueError(f"Competition {key} is too long: {slug}")
            source_validator(values["source_url"])
            if record.get("date_source_url"):
                source_validator(record["date_source_url"])
            start, end, checked = (
                date.fromisoformat(record[key]) for key in ("start_date", "end_date", "checked_on")
            )
            if not date(1800, 1, 1) <= start <= end <= checked <= timezone.localdate():
                raise ValueError(f"Invalid competition dates: {slug}")
            if not record.get("results"):
                raise ValueError(f"Competition has no results: {slug}")
            results, identities = [], set()
            for row in record["results"]:
                player_slug, name = row.get("player_slug"), row.get("name", "")
                if bool(player_slug) == bool(name) or (player_slug and player_slug not in players):
                    raise ValueError(f"Unknown or ambiguous participant: {slug}")
                # Result.team also stores a named participant without a local profile.
                participant = {"player": players.get(player_slug), "team": name}
                fields = {key: row.get(key, "") for key in ("score", "award", "category")}
                fields["source_url"] = row.get("source_url", record["source_url"])
                if not fields["category"]:
                    raise ValueError(f"Result requires a category: {slug}")
                for key, value in {"team": name, **fields}.items():
                    field = Result._meta.get_field(key)
                    if not isinstance(value, str) or len(value) > field.max_length:
                        raise ValueError(f"Invalid result {key}: {slug}")
                source_validator(fields["source_url"])
                rank = row.get("rank")
                if type(rank) is not int or rank < 1:
                    raise ValueError(f"Invalid result rank: {slug}")
                identity = (player_slug, name, fields["category"])
                if identity in identities:
                    raise ValueError(f"Duplicate competition result: {slug}")
                identities.add(identity)
                results.append((participant, {"rank": rank, **fields}))
            validated.append(
                (slug, {**values, "start_date": start, "end_date": end, "checked_on": checked}, results)
            )
        except (KeyError, TypeError, ValidationError) as error:
            raise ValueError(f"Invalid competition record: {record.get('slug', '?')}") from error
    return validated


@transaction.atomic
def seed_competitions(path, players):
    records = json.loads(path.read_text(encoding="utf-8"))
    validated = validate_competitions(records, players)
    events = {}
    for slug, fields, results in validated:
        year = fields["start_date"].year
        season, _ = Season.objects.update_or_create(
            slug=str(year),
            defaults={
                "year": year,
                "title": f"{year} shaxmat mavsumi",
                "description": "O‘zbekiston shaxmatining tanlangan musobaqalari va manbali natijalari.",
            },
        )
        event, _ = Event.objects.update_or_create(
            slug=slug, defaults={"season": season, "verification": "verified", **fields}
        )
        events[slug] = event
        for participant, values in results:
            Result.objects.update_or_create(
                event=event,
                **participant,
                category=values["category"],
                defaults={key: value for key, value in values.items() if key != "category"},
            )
    return events


def link_competition_games(path, events):
    """Connect existing curated scores without rewriting PGNs or annotations."""
    for record in json.loads(path.read_text(encoding="utf-8")):
        if record.get("event_slug") in events:
            MasterGame.objects.filter(slug=record["slug"]).update(event=events[record["event_slug"]])
