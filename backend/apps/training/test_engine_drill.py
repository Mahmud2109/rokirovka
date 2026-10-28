from unittest import skipUnless

import chess
from django.test import TestCase

from apps.accounts.models import Account
from apps.play.engine import computer_move, engine_path


def installed():
    try:
        return bool(engine_path())
    except Exception:
        return False


@skipUnless(installed(), "Install Stockfish or set STOCKFISH_PATH to run the native-engine integration.")
class EndgameEngineIntegrationTests(TestCase):
    def test_real_engine_can_complete_a_persisted_rook_mission(self):
        user = Account.objects.create_user(username="engine-integration")
        self.client.force_login(user)
        data = self.client.post("/api/drills/", {"kind": "endgame"}, content_type="application/json").json()
        for _ in range(60):
            if data["finished"]:
                break
            move = computer_move(chess.Board(data["fen"]), 6)
            response = self.client.post(
                f"/api/drills/{data['id']}/answer/",
                {"answer": move.uci(), "step": data["step"]},
                content_type="application/json",
            )
            self.assertEqual(response.status_code, 200, response.content)
            data = response.json()
        self.assertTrue(data["finished"], "The mission should reach mate within the move cap.")
        self.assertEqual(data["score"], 100)
        self.assertTrue(chess.Board(data["fen"]).is_checkmate())
        persisted = self.client.get(f"/api/drills/{data['id']}/").json()
        self.assertTrue(persisted["finished"])
        self.assertEqual(persisted["score"], 100)
