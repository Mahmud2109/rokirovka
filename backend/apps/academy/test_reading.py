from django.core.management import call_command
from django.test import TestCase

from apps.accounts.models import Account

from .models import Guide


class ReadingTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_academy", verbosity=0)

    def test_eight_original_guides_have_substantive_reading_and_actions(self):
        self.assertEqual(Guide.objects.count(), 8)
        for guide in Guide.objects.all():
            self.assertGreaterEqual(len(guide.sections), 4)
            self.assertGreater(sum(len(section["text"].split()) for section in guide.sections), 200)
            self.assertEqual(len(guide.takeaways), 3)
            self.assertTrue(all(link["to"].startswith("/") for link in guide.links))
        data = self.client.get("/api/guides/").json()
        self.assertEqual(len(data), 8)
        self.assertNotIn("sections", data[0])

    def test_guide_bookmarks_are_persistent_and_private(self):
        first = Account.objects.create_user(username="reader-one")
        second = Account.objects.create_user(username="reader-two")
        self.client.force_login(first)
        data = {"kind": "guide", "slug": "birinchi-hafta"}
        self.assertTrue(
            self.client.post("/api/bookmarks/", data, content_type="application/json").json()["saved"]
        )
        self.assertTrue(self.client.get("/api/guides/birinchi-hafta/").json()["saved"])
        self.client.force_login(second)
        self.assertFalse(self.client.get("/api/guides/birinchi-hafta/").json()["saved"])

    def test_unpublished_guides_are_hidden_and_published_guides_are_searchable(self):
        guide = Guide.objects.get(slug="xatodan-rejaga")
        self.assertTrue(
            any(
                item["url"] == "/guides/xatodan-rejaga"
                for item in self.client.get("/api/search/?q=tahlil").json()
            )
        )
        guide.is_published = False
        guide.save()
        self.assertEqual(self.client.get("/api/guides/xatodan-rejaga/").status_code, 404)
        self.assertFalse(any(item["slug"] == guide.slug for item in self.client.get("/api/guides/").json()))

    def test_lesson_navigation_follows_curriculum_order(self):
        first = self.client.get("/api/lessons/doska-va-rux/").json()
        self.assertIsNone(first["previous_lesson"])
        self.assertEqual(first["next_lesson"]["slug"], "fil-va-diagonal")
        # Every linked successor must lead back to the same lesson.
        following = self.client.get("/api/lessons/" + first["next_lesson"]["slug"] + "/").json()
        self.assertEqual(following["previous_lesson"]["slug"], first["slug"])

    def test_search_accepts_keyboard_apostrophes_and_opens_the_matched_book(self):
        data = self.client.get("/api/search/?q=do%27stlashish").json()
        self.assertTrue(any(item["url"] == "/guides/vaqtni-boshqarish" for item in data))
        books = self.client.get("/api/search/?q=Fischer").json()
        match = next(item for item in books if item["kind"] == "Kutubxona")
        self.assertIn("tab=book", match["url"])
        self.assertIn("q=", match["url"])
