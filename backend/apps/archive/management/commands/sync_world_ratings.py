import json

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from apps.archive.ratings import CATEGORIES, DISCIPLINES, get_rating_list, source_url


class Command(BaseCommand):
    help = "Refresh six public FIDE top lists, including their provisional expected ratings."

    def add_arguments(self, parser):
        parser.add_argument(
            "--export", action="store_true", help="Write the public snapshots to content/world-ratings.json"
        )

    def handle(self, *args, **options):
        snapshots = []
        for category in sorted(CATEGORIES):
            for discipline in ["standard", "rapid", "blitz"]:
                assert discipline in DISCIPLINES
                snapshot = get_rating_list(discipline, category, force=True)
                if snapshot.last_error or not snapshot.rows:
                    raise CommandError(
                        f"{category}/{discipline}: refresh failed; previous valid list retained."
                    )
                snapshots.append(
                    {
                        "discipline": discipline,
                        "category": category,
                        "period": snapshot.period.isoformat(),
                        "checked_at": snapshot.checked_at.isoformat(),
                        "source_url": source_url(discipline, category),
                        "players": snapshot.rows,
                    }
                )
                self.stdout.write(f"{category}/{discipline}: {len(snapshot.rows)} players, {snapshot.period}")
        if options["export"]:
            path = settings.BASE_DIR.parent / "content" / "world-ratings.json"
            path.write_text(json.dumps(snapshots, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            self.stdout.write(self.style.SUCCESS("Public rating snapshots exported."))
