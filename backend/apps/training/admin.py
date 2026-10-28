from django.contrib import admin

from .models import DrillAttempt, Puzzle, PuzzleAttempt, RaceRoom, TrainingRun


@admin.register(Puzzle)
class PuzzleAdmin(admin.ModelAdmin):
    list_display = ["key", "rating", "source", "popularity"]
    search_fields = ["key", "source_url"]
    list_filter = ["source"]


admin.site.register([TrainingRun, PuzzleAttempt, RaceRoom, DrillAttempt])
