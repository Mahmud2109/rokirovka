from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Account


@admin.register(Account)
class AccountAdmin(UserAdmin):
    list_display = ["username", "first_name", "email", "is_guest", "puzzle_rating", "play_rating", "is_staff"]
    fieldsets = (
        *UserAdmin.fieldsets,
        ("Rokirovka", {"fields": ("is_guest", "puzzle_rating", "play_rating", "daily_goal")}),
    )
