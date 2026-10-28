from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models.functions import Lower


class Account(AbstractUser):
    is_guest = models.BooleanField(default=False)
    puzzle_rating = models.PositiveIntegerField(default=1000)
    play_rating = models.PositiveIntegerField(default=1200)
    daily_goal = models.PositiveSmallIntegerField(default=10)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                Lower("email"), condition=~models.Q(email=""), name="unique_account_email"
            )
        ]

    @property
    def display_name(self):
        return self.first_name or (f"Mehmon {self.pk}" if self.is_guest else self.username)
