from django.test import TestCase

from apps.accounts.models import Account

from .models import Tournament, TournamentEntry
from .services import game_action


class TournamentTests(TestCase):
    def setUp(self):
        self.users = [
            Account.objects.create_user(username=f"p{i}", first_name=f"O‘yinchi {i}") for i in range(4)
        ]
        self.client.force_login(self.users[0])
        self.t = self.client.post(
            "/api/tournaments/",
            {"title": "Do‘stlar turniri", "rounds": 2, "minutes": 5, "increment": 3},
            content_type="application/json",
        ).json()
        self.pk = self.t["id"]
        for user in self.users[1:]:
            self.client.force_login(user)
            self.client.post(f"/api/tournaments/{self.pk}/")
        self.client.force_login(self.users[0])

    def advance(self):
        return self.client.post(f"/api/tournaments/{self.pk}/advance/")

    def test_owner_starts_pairs_players_once_and_forbids_premature_next_round(self):
        result = self.advance()
        self.assertEqual(result.status_code, 200)
        tournament = Tournament.objects.get(pk=self.pk)
        self.assertEqual(tournament.games.count(), 2)
        ids = [id for g in tournament.games.all() for id in (g.white_id, g.black_id)]
        self.assertEqual(len(set(ids)), 4)
        self.assertEqual(self.advance().status_code, 400)
        self.assertEqual(tournament.games.count(), 2)

    def test_nonowner_cannot_advance(self):
        self.client.force_login(self.users[1])
        self.assertEqual(self.advance().status_code, 403)

    def test_full_two_round_tournament_records_scores_and_finishes(self):
        self.advance()
        tournament = Tournament.objects.get(pk=self.pk)
        old_pairs = set()
        for game in tournament.games.all():
            old_pairs.add(frozenset([game.white_id, game.black_id]))
            game_action(game.black, game.id, "resign")
        self.assertEqual(self.advance().status_code, 200)
        for game in tournament.games.filter(round=2):
            self.assertNotIn(frozenset([game.white_id, game.black_id]), old_pairs)
            game_action(game.black, game.id, "resign")
        response = self.advance()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "finished")
        self.assertEqual(sum(r["points"] for r in response.json()["standings"]), 4)
        self.assertEqual(self.advance().json()["status"], "finished")

    def test_odd_field_gets_a_bye_and_no_player_is_paired_twice(self):
        TournamentEntry.objects.filter(tournament_id=self.pk, user=self.users[-1]).delete()
        self.advance()
        tournament = Tournament.objects.get(pk=self.pk)
        self.assertEqual(tournament.games.count(), 1)
        self.assertEqual(sum(e.byes for e in tournament.entries.all()), 1)
        self.assertEqual(
            sum(r["points"] for r in self.client.get(f"/api/tournaments/{self.pk}/").json()["standings"]), 1
        )
