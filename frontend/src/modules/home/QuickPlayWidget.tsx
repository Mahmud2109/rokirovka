import { useState } from "react";
import { useNavigate } from "react-router";
import { Alert, Button, ButtonBase, Paper } from "@mui/material";
import { Icon } from "../../shared/Icon";
import { post } from "../../shared/api";
import { useSession } from "../../app/Session";
import type { Game } from "../play/types";

const HUMAN_TIMES = [
  { label: "1+0", tag: "Bullet", minutes: 1, increment: 0 },
  { label: "3+2", tag: "Blits", minutes: 3, increment: 2 },
  { label: "5+0", tag: "Blits", minutes: 5, increment: 0 },
  { label: "10+0", tag: "Rapid", minutes: 10, increment: 0 },
];

const BOT_LEVELS = [
  { label: "Boshlang‘ich", elo: "600", level: 1, minutes: 10, increment: 0 },
  { label: "Havaskor", elo: "1200", level: 3, minutes: 10, increment: 0 },
  { label: "Klub o‘yinchisi", elo: "1600", level: 4, minutes: 5, increment: 3 },
  { label: "Usta", elo: "2000", level: 6, minutes: 5, increment: 3 },
];

export function QuickPlayWidget() {
  const navigate = useNavigate();
  const { user, ensureUser, loading: sessionLoading } = useSession();
  const [tab, setTab] = useState<"human" | "bot">("bot");
  const [timeIdx, setTimeIdx] = useState(1); // 3+2 default
  const [botIdx, setBotIdx] = useState(1); // Havaskor 1200 default
  const [color, setColor] = useState<"white" | "random" | "black">("white");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const start = async () => {
    if (busy || sessionLoading) return;
    setError("");
    setBusy(true);
    try {
      await ensureUser();
      if (tab === "bot") {
        const chosen = BOT_LEVELS[botIdx];
        const game = await post<Game>("/games/", {
          mode: "computer",
          color,
          level: chosen.level,
          minutes: chosen.minutes,
          increment: chosen.increment,
        });
        navigate(`/play/${game.id}`);
      } else {
        const tc = HUMAN_TIMES[timeIdx];
        if (!user || user.is_guest) {
          // Start an instant invite link game for friends so guests can play immediately without login friction
          const game = await post<Game>("/games/", {
            mode: "friend",
            color,
            level: 3,
            minutes: tc.minutes,
            increment: tc.increment,
          });
          navigate(`/play/${game.id}`);
          return;
        }
        const data = await post<{ game: Game | null }>("/matchmaking/", {
          mode: "rated",
          minutes: tc.minutes,
          increment: tc.increment,
        });
        if (data.game) {
          navigate(`/play/${data.game.id}`);
        } else {
          navigate(`/play?mode=rated&minutes=${tc.minutes}&increment=${tc.increment}`);
        }
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Paper component="section" className="qp-card" aria-label="Tezkor o‘yin">
      <div className="qp-header">
        <div>
          <span className="qp-kicker">
            <Icon name="Zap" size={14} />
            Tezkor o‘yin
          </span>
          <h2>Bir bosishda partiya boshlang</h2>
        </div>

        <div className="qp-tabs" role="tablist" aria-label="Raqib turi">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "human"}
            className={tab === "human" ? "is-active" : ""}
            onClick={() => {
              setTab("human");
              setError("");
            }}
          >
            <Icon name="Users" size={16} />
            Odam bilan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "bot"}
            className={tab === "bot" ? "is-active" : ""}
            onClick={() => {
              setTab("bot");
              setError("");
            }}
          >
            <Icon name="Swords" size={16} />
            Bot bilan
          </button>
        </div>
      </div>

      {tab === "human" ? (
        <div className="qp-grid" role="group" aria-label="Vaqt nazorati">
          {HUMAN_TIMES.map((tc, i) => (
            <ButtonBase
              key={tc.label}
              type="button"
              className={"qp-pill" + (timeIdx === i ? " is-selected" : "")}
              onClick={() => setTimeIdx(i)}
              aria-pressed={timeIdx === i}
            >
              <strong className="notranslate">{tc.label}</strong>
              <span>{tc.tag}</span>
            </ButtonBase>
          ))}
        </div>
      ) : (
        <div className="qp-grid" role="group" aria-label="Bot darajasi">
          {BOT_LEVELS.map((b, i) => (
            <ButtonBase
              key={b.elo}
              type="button"
              className={"qp-pill" + (botIdx === i ? " is-selected" : "")}
              onClick={() => setBotIdx(i)}
              aria-pressed={botIdx === i}
            >
              <strong>{b.label}</strong>
              <span className="notranslate">{b.elo}</span>
            </ButtonBase>
          ))}
        </div>
      )}

      <div className="qp-footer">
        <div className="qp-colors" role="group" aria-label="Dona rangi">
          {(
            [
              ["white", "Oq"],
              ["random", "Tasodifiy"],
              ["black", "Qora"],
            ] as const
          ).map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              className={"qp-color-btn" + (color === val ? " is-selected" : "")}
              onClick={() => setColor(val)}
              aria-pressed={color === val}
            >
              {val === "random" ? (
                <Icon name="Shuffle" size={13} />
              ) : (
                <span className={val === "white" ? "white-dot" : "black-dot"} />
              )}
              {lbl}
            </button>
          ))}
        </div>

        <Button
          variant="contained"
          size="large"
          className="qp-start-btn"
          disabled={busy || sessionLoading}
          onClick={() => void start()}
        >
          <Icon name={tab === "bot" ? "Play" : "Swords"} size={18} />
          {busy
            ? "Ochilmoqda…"
            : tab === "bot"
              ? `Bot bilan boshlash (${BOT_LEVELS[botIdx].elo})`
              : user && !user.is_guest
                ? `Raqib topish (${HUMAN_TIMES[timeIdx].label})`
                : `Do‘st bilan (${HUMAN_TIMES[timeIdx].label})`}
          <Icon name="ArrowRight" size={17} />
        </Button>
      </div>

      {error && (
        <Alert severity="error" sx={{ mt: 1.5 }}>
          {error}
        </Alert>
      )}
    </Paper>
  );
}
