from django.contrib import admin

from .models import Game, Tournament, TournamentEntry


@admin.register(Game)
class GameAdmin(admin.ModelAdmin):
    list_display = ["id", "white", "black", "mode", "status", "result", "created_at"]
    list_filter = ["mode", "status"]
    readonly_fields = [field.name for field in Game._meta.fields]

    def has_add_permission(self, request):
        return False


admin.site.register([Tournament, TournamentEntry])
