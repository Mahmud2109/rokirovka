import io
import random
from datetime import timedelta

import chess
import chess.pgn
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from apps.academy.seed_data import opening
from apps.archive.models import MasterGame
from apps.play.engine import computer_move
from common.api import member

from .models import DrillAttempt

EMPTY = "8/8/8/8/8/8/8/8 w - - 0 1"
KINDS = ("coordinates", "knight", "memory", "hanging", "guess", "endgame")
PIECE_NAMES = {"p": "Piyoda", "n": "Ot", "b": "Fil", "r": "Rux", "q": "Farzin", "k": "Shoh"}


def challenge_payload(attempt, feedback=None):
    state = attempt.challenge
    result = {
        "id": str(attempt.challenge_id),
        "kind": attempt.kind,
        "score": attempt.score,
        "finished": attempt.finished,
        "step": len(attempt.answers),
        "total": len(state.get("questions", [])),
        "server_now": timezone.now(),
        "feedback": feedback,
    }
    if attempt.kind == "knight":
        board = chess.Board(None)
        board.set_piece_at(chess.parse_square(state["current"]), chess.Piece(chess.KNIGHT, chess.WHITE))
        result.update(
            {
                "fen": board.fen(),
                "target": state["target"],
                "current": state["current"],
                "visited": state["visited"],
                "prompt": f"Otni {state['target']} ga olib boring. Faqat ot yurishlari qabul qilinadi.",
                "total": 20,
            }
        )
    elif attempt.kind == "endgame":
        result.update(
            {
                "fen": state["fen"],
                "prompt": "Oq bilan ustunlikni motga aylantiring. Kompyuter qora bilan himoyalanadi.",
                "moves": state["moves"],
                "total": 100,
            }
        )
    elif not attempt.finished:
        question = state["questions"][len(attempt.answers)]
        result.update(
            {
                key: value
                for key, value in question.items()
                if key in ("prompt", "fen", "choices", "source_url")
            }
        )
        if attempt.kind == "coordinates":
            result["target"] = question["answer"]
        if attempt.kind == "memory":
            until = timezone.datetime.fromisoformat(state["question_started"]) + timedelta(seconds=5)
            result["preview_until"] = until
            result["hide_pieces"] = timezone.now() >= until
            if result["hide_pieces"]:
                result["fen"] = EMPTY
    return result


def generate_questions(kind):
    rng = random.SystemRandom()
    if kind == "coordinates":
        return [
            {"prompt": f"{square} katagini toping.", "fen": EMPTY, "answer": square}
            for square in rng.sample(chess.SQUARE_NAMES, 10)
        ]
    if kind == "memory":
        positions = ["7k/8/8/8/8/8/4P3/3QK3 w - - 0 1", "7k/8/8/8/2B1P3/3P1N2/8/6K1 w - - 0 1"] + [
            opening(line)
            for line in [
                "e4 e5 Nf3 Nc6 Bc4 Bc5",
                "d4 d5 c4 e6 Nc3 Nf6",
                "c4 e5 Nc3 Nf6 g3 d5",
                "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6",
            ]
        ]
        questions = []
        for index in range(5):
            fen = positions[index] if index < 2 else rng.choice(positions[2:])
            board = chess.Board(fen)
            square = rng.choice([s for s, p in board.piece_map().items() if p.color])
            questions.append(
                {
                    "prompt": f"{chess.square_name(square)} katagida qaysi oq dona turganini eslang.",
                    "fen": fen,
                    "answer": board.piece_at(square).symbol().lower(),
                    "choices": [{"value": key, "label": label} for key, label in PIECE_NAMES.items()],
                }
            )
        return questions
    if kind == "hanging":
        positions = [
            "7k/8/8/8/3p4/8/3R4/4K3 w - - 0 1",
            "7k/8/8/4p3/8/8/4R3/6K1 w - - 0 1",
            "7k/8/8/8/2p5/8/8/2R1K3 w - - 0 1",
            "7k/8/8/3p4/8/8/8/3RK3 w - - 0 1",
            "7k/8/7r/8/8/8/8/2B1K3 w - - 0 1",
            "7k/8/8/8/3q2p1/5N2/8/4K3 w - - 0 1",
            "7k/8/8/7b/8/8/8/3QK3 w - - 0 1",
            "7k/3n4/8/8/8/8/3R4/4K3 w - - 0 1",
            "7k/8/8/4q3/8/8/1B6/4K3 w - - 0 1",
            "7k/8/4n3/8/3q4/p7/8/2BRK3 w - - 0 1",
            "8/7k/6r1/3p4/8/8/8/KB1R4 w - - 0 1",
        ]
        questions = []
        for fen in rng.choices(positions, k=6):
            board = chess.Board(fen)
            targets = [
                chess.square_name(s)
                for s, p in board.piece_map().items()
                if not p.color
                and p.piece_type != chess.KING
                and board.is_attacked_by(chess.WHITE, s)
                and not board.is_attacked_by(chess.BLACK, s)
            ]
            questions.append(
                {
                    "fen": fen,
                    "prompt": "Oq hujum qilayotgan himoyasiz qora donani bosing.",
                    "answers": targets,
                }
            )
        return questions
    if kind == "guess":
        master = MasterGame.objects.order_by("?").first()
        if not master:
            raise ValidationError("Avval arxivga haqiqiy partiya kiriting.")
        game = chess.pgn.read_game(io.StringIO(master.pgn))
        board, questions = game.board(), []
        for index, move in enumerate(game.mainline_moves()):
            if index in (8, 12, 16, 20, 24):
                alternatives = [m for m in board.legal_moves if m != move]
                choices = [move, *rng.sample(alternatives, min(2, len(alternatives)))]
                rng.shuffle(choices)
                questions.append(
                    {
                        "fen": board.fen(),
                        "prompt": f"{master.white if board.turn else master.black} bu vaziyatda qanday yurgan?",
                        "answer": move.uci(),
                        "actual_san": board.san(move),
                        "source_url": master.source_url,
                        "choices": [{"value": m.uci(), "label": board.san(m)} for m in choices],
                    }
                )
            board.push(move)
        return questions
    return []


@api_view(["GET", "POST"])
def drills(request):
    if request.method == "GET":
        stats = []
        for kind in KINDS:
            attempts = (
                DrillAttempt.objects.filter(user=request.user, kind=kind, finished=True)
                if request.user.is_authenticated
                else DrillAttempt.objects.none()
            )
            stats.append(
                {
                    "kind": kind,
                    "played": attempts.count(),
                    "best": attempts.order_by("-score").values_list("score", flat=True).first(),
                }
            )
        return Response(stats)
    user = member(request)
    kind = request.data.get("kind")
    if kind not in KINDS:
        raise ValidationError("O‘yin turi noto‘g‘ri.")
    state = {"question_started": timezone.now().isoformat(), "questions": generate_questions(kind)}
    if kind == "knight":
        state.update({"current": "a1", "target": "h8", "visited": ["a1"]})
    if kind == "endgame":
        state.update(
            {
                "fen": "7k/8/8/8/8/4K3/8/R7 w - - 0 1",
                "start_fen": "7k/8/8/8/8/4K3/8/R7 w - - 0 1",
                "moves": [],
            }
        )
    attempt = DrillAttempt.objects.create(user=user, kind=kind, challenge=state)
    return Response(challenge_payload(attempt), status=201)


@api_view(["GET"])
def drill_detail(request, pk):
    attempt = get_object_or_404(DrillAttempt, challenge_id=pk, user=member(request))
    return Response(challenge_payload(attempt))


@api_view(["POST"])
@transaction.atomic
def drill_answer(request, pk):
    attempt = get_object_or_404(
        DrillAttempt.objects.select_for_update(), challenge_id=pk, user=member(request)
    )
    if attempt.finished:
        raise ValidationError("O‘yin yakunlangan. Yangi urinishni boshlang.")
    if request.data.get("step") != len(attempt.answers):
        raise ValidationError("Javob allaqachon qabul qilingan. Vaziyatni yangilang.")
    answer = str(request.data.get("answer", ""))
    state = attempt.challenge
    feedback = None
    if attempt.kind == "knight":
        if answer not in chess.SQUARE_NAMES:
            raise ValidationError("Katakni tanlang.")
        a, b = chess.parse_square(state["current"]), chess.parse_square(answer)
        if sorted(
            [
                abs(chess.square_file(a) - chess.square_file(b)),
                abs(chess.square_rank(a) - chess.square_rank(b)),
            ]
        ) != [1, 2]:
            raise ValidationError("Ot 2+1 shaklda yuradi. Boshqa katak tanlang.")
        state["current"] = answer
        state["visited"].append(answer)
        attempt.finished = answer == state["target"] or len(attempt.answers) >= 19
        attempt.score = (
            max(0, 100 - max(0, len(attempt.answers) + 1 - 6) * 5) if answer == state["target"] else 0
        )
        attempt.answers.append({"square": answer})
    elif attempt.kind == "endgame":
        board = chess.Board(state.get("start_fen", "7k/8/8/8/8/4K3/8/R7 w - - 0 1"))
        for uci in state["moves"]:
            board.push_uci(uci)
        try:
            move = chess.Move.from_uci(answer)
        except ValueError:
            raise ValidationError("Yurish noto‘g‘ri.")
        if move not in board.legal_moves:
            raise ValidationError("Bu yurish qonuniy emas.")
        board.push(move)
        state["moves"].append(move.uci())
        if not board.is_game_over():
            ai = computer_move(board, 6)
            board.push(ai)
            state["moves"].append(ai.uci())
        state["fen"] = board.fen()
        attempt.answers.append({"move": answer})
        outcome = board.outcome()
        attempt.finished = bool(outcome) or len(attempt.answers) >= 100
        attempt.score = 100 if outcome and outcome.winner == chess.WHITE else 0
        if attempt.finished:
            feedback = {
                "correct": attempt.score > 0,
                "message": "Mot qo‘yildi. Rux va shoh hamkorligini bajardingiz."
                if attempt.score
                else "Mashq yakunlandi. Yana urinib, pat va shoh xavfsizligini tekshiring.",
            }
    else:
        question = state["questions"][len(attempt.answers)]
        if attempt.kind == "memory" and timezone.now() < timezone.datetime.fromisoformat(
            state["question_started"]
        ) + timedelta(seconds=5):
            raise ValidationError("Avval doskani eslab qoling. Javob berish besh soniyadan keyin ochiladi.")
        correct = (
            answer in question.get("answers", [])
            if attempt.kind == "hanging"
            else answer == question["answer"]
        )
        attempt.score += int(correct)
        attempt.answers.append({"answer": answer, "correct": correct})
        attempt.finished = len(attempt.answers) >= len(state["questions"])
        state["question_started"] = timezone.now().isoformat()
        if attempt.kind == "guess":
            message = f"Asl partiyada {question['actual_san']} o‘ynalgan. Boshqa qonuniy yurishlar ham yaxshi bo‘lishi mumkin; ularni tahlilda solishtiring."
        elif attempt.kind == "memory":
            message = f"Bu katakda {PIECE_NAMES[question['answer']].lower()} turgan."
        else:
            message = (
                "To‘g‘ri topdingiz."
                if correct
                else f"Javob: {', '.join(question.get('answers', [question.get('answer', '')]))}."
            )
        feedback = {"correct": correct, "message": message}
    attempt.challenge = state
    attempt.save()
    return Response(challenge_payload(attempt, feedback))
