import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button, MenuItem, Select, ButtonBase, Paper } from "@mui/material";
import { Icon } from "../../shared/Icon";
import { PageIntro, ErrorMessage, SectionTitle, Pill } from "../../shared/ui";
import { useSession } from "../../app/Session";
import { useResource } from "../../shared/useResource";
import { api, post } from "../../shared/api";
import type { Game } from "./types";
import { authLink } from "../../shared/navigation";

export default function PlayPage() {
  const { user, ensureUser } = useSession();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const mode = ["computer", "friend", "rated", "local"].includes(
    params.get("mode") || "",
  )
    ? params.get("mode")!
    : "computer";
  const [color, setColor] = useState("white");
  const [level, setLevel] = useState(3);
  const [minutes, setMinutes] = useState(10);
  const [increment, setIncrement] = useState(5);
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const history = useResource<Game[]>(user ? "/games/" : null, user?.id || 0);
  const config = { mode, color, level, minutes, increment };
  useEffect(() => {
    if (!waiting) return;
    let cancelled = false;
    const timer = window.setInterval(async () => {
      try {
        const data = await post<{ game: Game | null }>("/matchmaking/", {
          minutes,
          increment,
        });
        if (data.game && !cancelled) {
          setWaiting(false);
          navigate(`/play/${data.game.id}`);
        }
      } catch (e) {
        if (!cancelled) {
          setError((e as Error).message);
          setWaiting(false);
        }
      }
    }, 2500);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [waiting, minutes, increment, navigate]);
  const start = async () => {
    if (mode === "rated" && (!user || user.is_guest)) {
      navigate(authLink("login", "/play?mode=rated"));
      return;
    }
    setBusy(true);
    setError("");
    try {
      await ensureUser();
      if (mode === "rated") {
        const data = await post<{ game: Game | null }>("/matchmaking/", config);
        if (data.game) navigate(`/play/${data.game.id}`);
        else setWaiting(true);
      } else {
        const game = await post<Game>("/games/", config);
        navigate(`/play/${game.id}`);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PageIntro
        eyebrow="O‘YIN"
        title="Shaxmat o‘ynash."
        description="Kompyuter bilan mashq qiling yoki do‘stingizni taklif eting."
        action={
          <Button component={Link} to="/analysis" variant="outlined">
            <Icon name="Focus" size={18} />
            Tahlil doskasi
          </Button>
        }
      />
      <div className="play-setup">
        <div className="play-mode-list">
          {[
            [
              "computer",
              "Kompyuter bilan",
              "Stockfish bilan olti darajada mashq.",
              "Swords",
              "#dbe8ce",
            ],
            [
              "friend",
              "Do‘st bilan",
              "Taklif havolasini ulashing va boshlang.",
              "Users",
              "#cddfe8",
            ],
            [
              "rated",
              "Raqib topish",
              "Akkaunt bilan reytingli onlayn partiya.",
              "Swords",
              "#f1dcb9",
            ],
            [
              "local",
              "Bir doskada",
              "Ikki kishi, bitta qurilma. Erkin mashq.",
              "Grid2X2",
              "#e9d7e2",
            ],
          ].map(([key, title, text, icon, bg]) => (
            <ButtonBase
              className={`play-mode ${mode === key ? "selected" : ""}`}
              aria-pressed={mode === key}
              key={key}
              onClick={() => {
                if (!waiting) setParams({ mode: key });
              }}
            >
              <span style={{ background: bg }}>
                <Icon name={icon} size={26} />
              </span>
              <div>
                <strong>{title}</strong>
                <small>{text}</small>
              </div>
              <Icon name="ChevronRight" size={17} />
            </ButtonBase>
          ))}
          <div className="play-extra">
            <Link to="/tournaments">
              <Icon name="Trophy" />
              Turnirlar
              <Icon name="ArrowUpRight" size={16} />
            </Link>
            <Link to="/games">
              <Icon name="Grid2X2" />
              O‘quv o‘yinlari
              <Icon name="ArrowUpRight" size={16} />
            </Link>
          </div>
        </div>
        <Paper component="section" className="play-config panel">
          <div className="play-config-art" aria-hidden="true">
            ♞<span>♟</span>
          </div>
          <h2>
            {mode === "computer"
              ? "Kompyuter bilan mashq"
              : mode === "friend"
                ? "Do‘stingizni taklif qiling"
                : mode === "rated"
                  ? "Reytingli partiya"
                  : "Bir qurilmada ikki kishi"}
          </h2>
          {mode === "computer" && (
            <label className="field-label">
              Kompyuter darajasi
              <Select
                inputProps={{ "aria-label": "Kompyuter darajasi" }}
                fullWidth
                size="small"
                value={level}
                disabled={busy || waiting}
                onChange={(e) => setLevel(Number(e.target.value))}
              >
                {[
                  [1, "1 · Boshlang‘ich"],
                  [2, "2 · O‘rganayotgan"],
                  [3, "3 · Havaskor"],
                  [4, "4 · Tajribali"],
                  [5, "5 · Kuchli"],
                  [6, "6 · Eng kuchli"],
                ].map(([value, title]) => (
                  <MenuItem key={value} value={value}>
                    {title}
                  </MenuItem>
                ))}
              </Select>
            </label>
          )}
          {mode !== "rated" && mode !== "local" && (
            <div className="color-select" role="group" aria-label="Dona rangi">
              {[
                ["white", "♔", "Oq"],
                ["random", "◐", "Tasodifiy"],
                ["black", "♚", "Qora"],
              ].map(([key, symbol, title]) => (
                <ButtonBase
                  key={key}
                  aria-pressed={color === key}
                  disabled={busy || waiting}
                  className={color === key ? "selected" : ""}
                  onClick={() => setColor(key)}
                >
                  <span>{symbol}</span>
                  {title}
                </ButtonBase>
              ))}
            </div>
          )}
          {mode !== "local" && (
            <div className="time-select">
              <label className="field-label">
                Daqiqa
                <Select
                  inputProps={{ "aria-label": "Daqiqa" }}
                  fullWidth
                  size="small"
                  value={minutes}
                  disabled={busy || waiting}
                  onChange={(e) => setMinutes(Number(e.target.value))}
                >
                  {[1, 3, 5, 10, 15, 30].map((n) => (
                    <MenuItem key={n} value={n}>
                      {n} daqiqa
                    </MenuItem>
                  ))}
                </Select>
              </label>
              <label className="field-label">
                Har yurishga
                <Select
                  inputProps={{ "aria-label": "Har yurishga" }}
                  fullWidth
                  size="small"
                  value={increment}
                  disabled={busy || waiting}
                  onChange={(e) => setIncrement(Number(e.target.value))}
                >
                  {[0, 2, 3, 5, 10, 15].map((n) => (
                    <MenuItem key={n} value={n}>
                      +{n} soniya
                    </MenuItem>
                  ))}
                </Select>
              </label>
            </div>
          )}
          <ErrorMessage message={error} />
          {waiting ? (
            <div className="match-waiting">
              <span className="waiting-pulse" />
              <strong>Raqib qidirilmoqda…</strong>
              <p className="muted">
                {minutes} + {increment} vaqt nazoratida. Boshqa o‘yinchi
                qo‘shilgach partiya avtomatik ochiladi.
              </p>
              <Button
                variant="outlined"
                fullWidth
                onClick={async () => {
                  try {
                    await api("/matchmaking/", { method: "DELETE" });
                    setWaiting(false);
                  } catch (error) {
                    setError((error as Error).message);
                  }
                }}
              >
                Qidiruvni to‘xtatish
              </Button>
            </div>
          ) : (
            <Button
              variant="contained"
              size="large"
              fullWidth
              disabled={busy}
              onClick={start}
            >
              {busy
                ? "Doska tayyorlanmoqda…"
                : mode === "friend"
                  ? "Taklif yaratish"
                  : mode === "rated"
                    ? !user || user.is_guest
                      ? "Kirish va raqib topish"
                      : "Raqib qidirish"
                    : "O‘yinni boshlash"}
              <Icon name="ArrowUpRight" size={18} />
            </Button>
          )}
          <small className="muted">
            {mode === "computer"
              ? "Darajalar mashq uchun. Ular FIDE yoki onlayn reytingga tenglashtirilmaydi."
              : mode === "local"
                ? "Bitta qurilmada navbat bilan yuring. Bu rejimda vaqt cheklanmaydi."
                : "Vaqt nazoratini tanlang va boshlang."}
          </small>
        </Paper>
      </div>
      <ErrorMessage
        message={
          history.error
            ? "Partiyalar tarixini yuklab bo‘lmadi. " + history.error
            : ""
        }
        onRetry={history.reload}
      />
      {history.data && history.data.length > 0 && (
        <section className="home-section">
          <SectionTitle title="So‘nggi partiyalaringiz" />
          <Paper component="div" className="game-history">
            {history.data.slice(0, 8).map((game) => (
              <Link
                className="game-history-row"
                to={`/play/${game.id}`}
                key={game.id}
              >
                <Icon name="Swords" />
                <div>
                  <strong>
                    {game.white.name} — {game.black.name}
                  </strong>
                  <small>
                    {new Date(game.created_at).toLocaleDateString("uz-UZ")} ·{" "}
                    {game.san.length} yarim yurish
                  </small>
                </div>
                <Pill>
                  {game.status === "finished"
                    ? game.result
                    : game.status === "waiting"
                      ? "Taklif"
                      : "Davom etmoqda"}
                </Pill>
                <Icon name="ArrowUpRight" size={16} />
              </Link>
            ))}
          </Paper>
        </section>
      )}
    </>
  );
}
