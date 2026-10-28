from datetime import timedelta

import chess
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import LessonProgress


def check_exercise(exercise, uci):
    board = chess.Board(exercise["fen"])
    try:
        move = chess.Move.from_uci(uci)
    except ValueError:
        return False
    if move not in board.legal_moves:
        return False
    if exercise.get("rule") == "mate":
        board.push(move)
        return board.is_checkmate()
    return uci in exercise.get("moves", [])


@transaction.atomic
def answer_lesson(user, lesson, exercise_id, uci):
    exercise = next((e for e in lesson.exercises if e["id"] == exercise_id), None)
    if not exercise:
        raise ValidationError("Mashq topilmadi.")
    progress, _ = LessonProgress.objects.get_or_create(user=user, lesson=lesson)
    progress = LessonProgress.objects.select_for_update().get(pk=progress.pk)
    correct = check_exercise(exercise, uci)
    progress.attempts += 1
    if correct:
        progress.solved = list(dict.fromkeys([*progress.solved, exercise_id]))
        if len(progress.solved) == len(lesson.exercises) and not progress.completed_at:
            progress.completed_at = timezone.now()
            progress.review_due = timezone.now() + timedelta(days=1)
    progress.save()
    return {
        "correct": correct,
        "explanation": exercise["explanation"]
        if correct
        else exercise.get("hint", "Tahdid va himoyani yana tekshiring."),
        "solved": progress.solved,
        "completed": bool(progress.completed_at),
    }


@transaction.atomic
def review_lesson(user, lesson, answers):
    progress = (
        LessonProgress.objects.select_for_update()
        .filter(user=user, lesson=lesson, completed_at__isnull=False)
        .first()
    )
    if not progress:
        raise ValidationError("Avval dars mashqlarini yakunlang.")
    if progress.review_due and progress.review_due > timezone.now():
        raise ValidationError(
            "Navbatdagi takrorlash vaqti hali kelmadi. Darsni erkin qayta mashq qilishingiz mumkin."
        )
    correct = (
        bool(lesson.exercises)
        and len(answers) == len(lesson.exercises)
        and all(check_exercise(e, str(answers.get(e["id"], ""))) for e in lesson.exercises)
    )
    progress.review_level = min(6, progress.review_level + 1) if correct else 0
    progress.reviewed_at = timezone.now()
    intervals = [1, 3, 7, 14, 30, 60, 120]
    progress.review_due = timezone.now() + timedelta(days=intervals[progress.review_level])
    progress.save()
    return {"correct": correct, "review_due": progress.review_due}
