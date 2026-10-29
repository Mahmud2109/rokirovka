"""Public FIDE top lists, including FIDE's own provisional expected columns."""

import re
from datetime import date, timedelta
from html.parser import HTMLParser

import requests
from django.utils import timezone

from .models import WorldRatingList

DISCIPLINES = {"standard", "rapid", "blitz"}
CATEGORIES = {"open", "women"}
REFRESH_SECONDS = 900
MONTHS = "January February March April May June July August September October November December".split()


def list_name(discipline, category):
    if discipline not in DISCIPLINES or category not in CATEGORIES:
        raise ValueError("Noto‘g‘ri reyting yo‘nalishi yoki toifasi.")
    return (
        category if discipline == "standard" else f"{'men' if category == 'open' else 'women'}_{discipline}"
    )


def source_url(discipline, category):
    return f"https://ratings.fide.com/top_lists.phtml?list={list_name(discipline, category)}&expected=show"


class TopListParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.rows = []
        self.cells = None
        self.cell = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "tr":
            self.cells = []
        elif tag == "td" and self.cells is not None:
            self.cell = {"text": "", "class": attrs.get("class", ""), "fide_id": None}
        elif tag == "a" and self.cell is not None:
            match = re.fullmatch(r"/profile/(\d+)", attrs.get("href", ""))
            if match:
                self.cell["fide_id"] = match[1]

    def handle_data(self, data):
        if self.cell is not None:
            self.cell["text"] += data

    def handle_endtag(self, tag):
        if tag == "td" and self.cell is not None:
            self.cell["text"] = " ".join(self.cell["text"].split())
            self.cells.append(self.cell)
            self.cell = None
        elif tag == "tr" and self.cells is not None:
            if any(cell["fide_id"] for cell in self.cells):
                self.rows.append(self.cells)
            self.cells = None


def parse_top_list(html):
    period_match = re.search(r"\b(" + "|".join(MONTHS) + r")\s+(20\d{2})\b", html)
    if not period_match:
        raise ValueError("FIDE ro‘yxati davri aniqlanmadi.")
    period = date(int(period_match[2]), MONTHS.index(period_match[1]) + 1, 1)
    parser = TopListParser()
    parser.feed(html)
    rows = []
    for cells in parser.rows:
        if len(cells) < 5:
            raise ValueError("FIDE jadvali shakli o‘zgargan.")
        rank, name, federation, rating, born = cells[:5]
        row = {
            "rank": int(rank["text"]),
            "fide_id": name["fide_id"],
            "name": name["text"],
            "federation": federation["text"],
            "rating": int(rating["text"]),
            "born": int(born["text"]) if born["text"].isdigit() else None,
            "expected_rating": None,
            "expected_rank": None,
        }
        for cell in cells[5:]:
            if "exp_column" in cell["class"].split() and cell["text"] not in ("", "-", "—"):
                row["expected_rating"] = round(float(cell["text"]), 2)
            elif "exp_rank_column" in cell["class"].split() and cell["text"].isdigit():
                row["expected_rank"] = int(cell["text"])
        if (
            not row["fide_id"]
            or not 1 <= row["rank"] <= 200
            or not 1200 <= row["rating"] <= 3500
            or not re.fullmatch(r"[A-Z]{3}", row["federation"])
            or row["expected_rating"] is not None
            and not 1200 <= row["expected_rating"] <= 3500
        ):
            raise ValueError("FIDE reyting qatori tekshiruvdan o‘tmadi.")
        rows.append(row)
    if len(rows) != 100 or len({r["fide_id"] for r in rows}) != len(rows):
        raise ValueError("FIDE ro‘yxati to‘liq emas yoki takrorlangan.")
    return period, rows


def fetch_top_list(discipline, category):
    response = requests.get(
        "https://ratings.fide.com/a_top.php",
        params={"list": list_name(discipline, category)},
        headers={"User-Agent": "Rokirovka/1.0 (public chess ratings; cached 15 minutes)"},
        timeout=(4, 12),
    )
    response.raise_for_status()
    if len(response.content) > 2_000_000:
        raise ValueError("FIDE javobi hajmi kutilganidan katta.")
    return parse_top_list(response.text)


def get_rating_list(discipline, category, force=False):
    list_name(discipline, category)
    snapshot, _ = WorldRatingList.objects.get_or_create(discipline=discipline, category=category)
    now = timezone.now()
    # A conditional update leases this list: simultaneous readers keep the last valid snapshot.
    claimed = (
        WorldRatingList.objects.filter(pk=snapshot.pk)
        if force
        else WorldRatingList.objects.filter(pk=snapshot.pk, next_refresh_at__lte=now)
    ).update(next_refresh_at=now + timedelta(seconds=60))
    if claimed:
        try:
            period, rows = fetch_top_list(discipline, category)
            if snapshot.period and period < snapshot.period:
                raise ValueError("FIDE manbasi avvalgi davrga qaytdi.")
            WorldRatingList.objects.filter(pk=snapshot.pk).update(
                period=period,
                rows=rows,
                checked_at=now,
                last_error="",
                next_refresh_at=now + timedelta(seconds=REFRESH_SECONDS),
            )
        except (requests.RequestException, ValueError, TypeError, KeyError) as error:
            WorldRatingList.objects.filter(pk=snapshot.pk).update(
                last_error=type(error).__name__, next_refresh_at=now + timedelta(minutes=5)
            )
    snapshot.refresh_from_db()
    return snapshot
