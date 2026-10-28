import html
import json
import re
from datetime import date

import requests
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from apps.archive.models import Player, RatingSnapshot

MONTHS = {
    name: i + 1
    for i, name in enumerate(
        ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    )
}


def parse_history(text):
    result = []
    for row in re.findall(r"<tr[^>]*>(.*?)</tr>", text, re.S):
        cells = [
            html.unescape(re.sub("<[^>]+>", " ", cell)).strip()
            for cell in re.findall(r"<td[^>]*>(.*?)</td>", row, re.S)
        ]
        if not cells or not re.fullmatch(r"\d{4}-[A-Z][a-z]{2}", cells[0]) or len(cells) < 7:
            continue
        year, month = cells[0].split("-")
        values = [int(cells[i]) if cells[i].isdigit() and int(cells[i]) > 0 else None for i in (1, 3, 5)]
        result.append((date(int(year), MONTHS[month], 1), values))
    return result


class Command(BaseCommand):
    help = (
        "Fetch official monthly FIDE history for the curated players. No estimated live ratings are stored."
    )

    def handle(self, *args, **options):
        manifest = []
        for player in Player.objects.all():
            url = f"https://ratings.fide.com/profile/{player.fide_id}"
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            history = parse_history(response.text)
            if not history:
                raise CommandError(f"No rating rows found for {player.name}; schema may have changed.")
            for period, (standard, rapid, blitz) in history[:24]:
                RatingSnapshot.objects.update_or_create(
                    player=player,
                    period=period,
                    defaults={"standard": standard, "rapid": rapid, "blitz": blitz, "source_url": url},
                )
            manifest.append(
                {
                    "player": player.slug,
                    "fide_id": player.fide_id,
                    "source": url,
                    "latest_period": str(history[0][0]),
                }
            )
            self.stdout.write(
                f"{player.name}: {history[0][0]} verified; {min(24, len(history))} monthly records."
            )
        path = settings.BASE_DIR.parent / "content" / "fide-import.json"
        path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
