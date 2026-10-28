from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from common.api import integer, member

from .models import Game, Tournament, TournamentEntry
from .services import expire_clock, time_control


def standings(tournament):
    entries = list(tournament.entries.select_related("user"))
    scores = {e.user_id: Decimal(e.byes) for e in entries}
    wins = {e.user_id: 0 for e in entries}
    opponents = {e.user_id: [] for e in entries}
    for game in tournament.games.all():
        opponents[game.white_id].append(game.black_id)
        opponents[game.black_id].append(game.white_id)
        if game.status != "finished":
            continue
        if game.result == "1-0":
            scores[game.white_id] += 1
            wins[game.white_id] += 1
        elif game.result == "0-1":
            scores[game.black_id] += 1
            wins[game.black_id] += 1
        elif game.result == "1/2-1/2":
            scores[game.white_id] += Decimal(".5")
            scores[game.black_id] += Decimal(".5")
    rows = [
        {
            "user_id": e.user_id,
            "name": e.user.display_name,
            "points": float(scores[e.user_id]),
            "buchholz": float(sum((scores.get(o, 0) for o in opponents[e.user_id]), Decimal(0))),
            "wins": wins[e.user_id],
            "byes": e.byes,
        }
        for e in entries
    ]
    return sorted(rows, key=lambda r: (-r["points"], -r["buchholz"], -r["wins"], r["name"]))


def payload(tournament, user):
    games = list(tournament.games.select_related("white", "black").order_by("-round", "id"))
    mine = next(
        (
            g
            for g in games
            if user.is_authenticated and user.pk in (g.white_id, g.black_id) and g.status == "active"
        ),
        None,
    )
    return {
        "id": str(tournament.id),
        "title": tournament.title,
        "owner_id": tournament.owner_id,
        "status": tournament.status,
        "rounds": tournament.rounds,
        "current_round": tournament.current_round,
        "minutes": tournament.initial_ms // 60000,
        "increment": tournament.increment_ms // 1000,
        "standings": standings(tournament),
        "joined": user.is_authenticated and tournament.entries.filter(user=user).exists(),
        "my_game": str(mine.id) if mine else None,
        "games": [
            {
                "id": str(g.id),
                "round": g.round,
                "white": g.white.display_name,
                "black": g.black.display_name,
                "result": g.result,
                "status": g.status,
            }
            for g in games
        ],
    }


@api_view(["GET", "POST"])
def collection(request):
    if request.method == "GET":
        return Response(
            [
                {
                    "id": str(t.id),
                    "title": t.title,
                    "status": t.status,
                    "rounds": t.rounds,
                    "current_round": t.current_round,
                    "participants": t.entries.count(),
                    "minutes": t.initial_ms // 60000,
                    "increment": t.increment_ms // 1000,
                }
                for t in Tournament.objects.order_by("-created_at")[:50]
            ]
        )
    user = member(request)
    title = str(request.data.get("title", "")).strip()
    rounds = integer(request.data.get("rounds", 3))
    if not 3 <= len(title) <= 100 or not 1 <= rounds <= 5:
        raise ValidationError("Turnir nomi 3–100 belgi, turlar soni 1–5 bo‘lsin.")
    initial, increment = time_control(request.data)
    with transaction.atomic():
        tournament = Tournament.objects.create(
            owner=user, title=title, rounds=rounds, initial_ms=initial, increment_ms=increment
        )
        TournamentEntry.objects.create(tournament=tournament, user=user)
    return Response(payload(tournament, user), status=201)


@api_view(["GET", "POST", "DELETE"])
@transaction.atomic
def detail(request, pk):
    tournament = get_object_or_404(Tournament.objects.select_for_update(), pk=pk)
    if request.method in ("POST", "DELETE"):
        user = member(request)
        if tournament.status != "registration":
            raise ValidationError("Ro‘yxatdan o‘tish yakunlangan.")
        if request.method == "POST":
            if tournament.entries.count() >= 16 and not tournament.entries.filter(user=user).exists():
                raise ValidationError("Turnirda 16 ishtirokchi bor. Ro‘yxat to‘lgan.")
            TournamentEntry.objects.get_or_create(tournament=tournament, user=user)
        elif user.pk == tournament.owner_id:
            raise ValidationError("Tashkilotchi ro‘yxatdan chiqolmaydi.")
        else:
            tournament.entries.filter(user=user).delete()
    for game in tournament.games.select_for_update().filter(status="active"):
        expire_clock(game)
    return Response(payload(tournament, request.user))


@api_view(["POST"])
@transaction.atomic
def advance(request, pk):
    user = member(request)
    tournament = get_object_or_404(Tournament.objects.select_for_update(), pk=pk)
    if tournament.owner_id != user.pk:
        raise PermissionDenied("Turlarni tashkilotchi boshqaradi.")
    if tournament.status == "finished":
        return Response(payload(tournament, user))
    entries = list(tournament.entries.select_for_update().select_related("user"))
    if len(entries) < 2:
        raise ValidationError("Boshlash uchun kamida ikki ishtirokchi kerak.")
    for game in tournament.games.select_for_update().filter(status="active"):
        expire_clock(game)
    if tournament.games.filter(status="active").exists():
        raise ValidationError("Avval joriy turdagi barcha partiyalar yakunlansin.")
    ranking = standings(tournament)
    scores = {r["user_id"]: r["points"] for r in ranking}
    for e in entries:
        e.points = scores[e.user_id]
        e.save(update_fields=["points"])
    if tournament.current_round >= tournament.rounds:
        tournament.status = "finished"
        tournament.save()
        return Response(payload(tournament, user))
    tournament.current_round += 1
    tournament.status = "active"
    tournament.save()
    rank = {r["user_id"]: i for i, r in enumerate(ranking)}
    entries.sort(key=lambda e: rank[e.user_id])
    if len(entries) % 2:
        bye = next((e for e in reversed(entries) if e.byes == 0), entries[-1])
        bye.byes += 1
        bye.points += 1
        bye.save(update_fields=["byes", "points"])
        entries.remove(bye)
    played = set()
    balance = {e.user_id: 0 for e in entries}
    for game in tournament.games.all():
        played.add(frozenset([game.white_id, game.black_id]))
        if game.white_id in balance:
            balance[game.white_id] += 1
        if game.black_id in balance:
            balance[game.black_id] -= 1
    while entries:
        white = entries.pop(0)
        black = next((e for e in entries if frozenset([white.user_id, e.user_id]) not in played), entries[0])
        entries.remove(black)
        if balance[white.user_id] > balance[black.user_id] or (
            balance[white.user_id] == balance[black.user_id] and tournament.current_round % 2 == 0
        ):
            white, black = black, white
        Game.objects.create(
            white=white.user,
            black=black.user,
            mode="tournament",
            status="active",
            tournament=tournament,
            round=tournament.current_round,
            white_ms=tournament.initial_ms,
            black_ms=tournament.initial_ms,
            initial_ms=tournament.initial_ms,
            increment_ms=tournament.increment_ms,
            last_move_at=timezone.now(),
        )
    return Response(payload(tournament, user))
