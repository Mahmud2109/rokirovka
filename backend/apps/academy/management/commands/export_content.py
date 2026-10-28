import json

from django.conf import settings
from django.core.management.base import BaseCommand

from apps.archive.models import RatingSnapshot
from apps.training.models import Puzzle


class Command(BaseCommand):
    help = "Export public curated puzzles and FIDE snapshots so a fresh checkout can seed content offline."

    def handle(self, *args, **options):
        destination = settings.BASE_DIR.parent / "content"
        puzzles = list(
            Puzzle.objects.filter(source="lichess-cc0")
            .order_by("key")
            .values(
                "key", "fen", "moves", "rating", "themes", "explanation", "source", "source_url", "popularity"
            )
        )
        ratings = list(
            RatingSnapshot.objects.select_related("player").values(
                "player__fide_id", "period", "standard", "rapid", "blitz", "source_url"
            )
        )
        for rating in ratings:
            rating["period"] = rating["period"].isoformat()
        (destination / "puzzles.json").write_text(
            json.dumps(puzzles, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
        )
        (destination / "fide-ratings.json").write_text(
            json.dumps(ratings, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        self.stdout.write(
            self.style.SUCCESS(
                f"{len(puzzles)} public puzzles and {len(ratings)} rating records exported. No user records exported."
            )
        )
