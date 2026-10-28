from django.core.management import call_command
from django.test import TestCase

from .management.commands.sync_fide import parse_history
from .models import Event, MasterGame, Player


class ArchiveTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_archive", verbosity=0)

    def test_every_curated_result_links_to_primary_source(self):
        self.assertEqual(Player.objects.count(), 6)
        self.assertEqual(Event.objects.count(), 4)
        for event in Event.objects.prefetch_related("results"):
            self.assertLessEqual(event.start_date, event.end_date)
            self.assertTrue(event.source_url.startswith("https://www.fide.com/"))
            for result in event.results.all():
                self.assertEqual(bool(result.player_id) + bool(result.team), 1)
                self.assertTrue(result.source_url)

    def test_public_archive_returns_real_profiles_and_replayable_game(self):
        data = self.client.get("/api/uzbekistan/").json()
        self.assertEqual(len(data["players"]), 6)
        self.assertEqual(data["players"][0]["fide_id"], "14204118")
        game = MasterGame.objects.first()
        self.assertIsNotNone(game)
        response = self.client.get(f"/api/uzbekistan/games/{game.slug}/")
        self.assertEqual(response.status_code, 200)
        self.assertGreater(len(response.json()["moves"]), 20)

    def test_fide_parser_reads_monthly_columns_and_ignores_estimated_values(self):
        html = "<tr><td>2026-Oct</td><td>2780</td><td>10</td><td>2704</td><td>0</td><td>2819</td><td>15</td></tr><tr><td>Expected</td><td>2799</td></tr>"
        records = parse_history(html)
        self.assertEqual(len(records), 1)
        self.assertEqual(records[0][1], [2780, 2704, 2819])
        self.assertEqual(str(records[0][0]), "2026-10-01")
