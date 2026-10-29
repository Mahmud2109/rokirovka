import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  Alert,
  Button,
  MenuItem,
  Select,
  Paper,
  ButtonBase,
} from "@mui/material";
import { Chess } from "chess.js";
import { PageIntro, ErrorMessage, Loading, Pill } from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import { useResource } from "../../shared/useResource";
import { useSession } from "../../app/Session";
import { api, post } from "../../shared/api";
import Board from "../../shared/Board";
import type { Run, TrainingCatalog } from "../../shared/types";
import { usePageTitle } from "../../shared/usePageTitle";
import { analysisLink, trainingName as modeName } from "../../shared/training";

const modes = [
  {
    key: "practice",
    title: "O‘z darajangizda",
    subtitle: "Reyting va mavzular",
    description:
      "Sizning darajangizga yaqin vaziyatlar. Birinchi mustaqil urinish reytingga ta’sir qiladi.",
    icon: "Target",
    color: "#dbe8ce",
    tag: "REYTINGLI",
  },
  {
    key: "storm",
    title: "Puzzle Storm",
    subtitle: "Vaqt bilan bellashing",
    description:
      "Vaqtga qarshi o‘ynang. To‘g‘ri yurishlar combo’ni to‘ldiradi; xato 10 soniya vaqt oladi.",
    icon: "Zap",
    color: "#f1dcb9",
    tag: "3 DAQIQA",
  },
  {
    key: "streak",
    title: "Puzzle Streak",
    subtitle: "Birinchi xatogacha",
    description:
      "Vaqt cheklanmagan. Birinchi xatogacha iloji boricha ko‘p vaziyatni yeching.",
    icon: "Flame",
    color: "#e9d7e2",
    tag: "BITTA IMKONIYAT",
  },
  {
    key: "daily",
    title: "Bugungi puzzle",
    subtitle: "Har kun yangi vaziyat",
    description:
      "Bugun hamma uchun bir xil vaziyat. Shoshilmay yeching va yechimni doskada qayta ko‘ring.",
    icon: "Sun",
    color: "#e8e4c3",
    tag: "KUNLIK",
  },
  {
    key: "review",
    title: "Xatolardan o‘rganing",
    subtitle: "Xato vaziyatlarga qayting",
    description:
      "Oldin xato qilingan vaziyatlarga qayting. G‘oyani mustahkamlang va javobni mustaqil toping.",
    icon: "RotateCcw",
    color: "#cddfe8",
    tag: "TAKRORLASH",
  },
];
export function TrainingSession({
  id,
  onRestart,
  embedded = false,
}: {
  id: string;
  onRestart: () => void;
  embedded?: boolean;
}) {
  const { data, loading, error, reload } = useResource<Run>(
    `/training/runs/${id}/`,
  );
  const [run, setRun] = useState<Run | null>(null);
  const [busy, setBusy] = useState(false);
  const [moveError, setMoveError] = useState("");
  const [remaining, setRemaining] = useState(0);
  const [step, setStep] = useState<number | null>(null);
  const { refresh } = useSession();
  const expired = useRef(false);
  usePageTitle(run ? modeName(run.mode) : undefined);
  useEffect(() => {
    setRun(data);
    setStep(null);
    expired.current = false;
  }, [data]);
  useEffect(() => {
    if (!run?.expires_at || run.finished) return;
    const offset = new Date(run.server_now).getTime() - Date.now();
    const tick = () => {
      const seconds = Math.max(
        0,
        Math.ceil(
          (new Date(run.expires_at!).getTime() - Date.now() - offset) / 1000,
        ),
      );
      setRemaining(seconds);
      if (seconds === 0 && !expired.current) {
        expired.current = true;
        api<Run>(`/training/runs/${id}/`)
          .then(setRun)
          .catch((e) => setMoveError(e.message));
      }
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [run?.expires_at, run?.finished, id]);
  useEffect(() => {
    if (!run?.starts_at || run.puzzle || run.finished) return;
    const delay = Math.max(
      0,
      new Date(run.starts_at).getTime() - new Date(run.server_now).getTime(),
    );
    const timer = window.setTimeout(
      () =>
        api<Run>(`/training/runs/${id}/`)
          .then(setRun)
          .catch((e) => setMoveError(e.message)),
      delay + 80,
    );
    return () => clearTimeout(timer);
  }, [run?.starts_at, run?.puzzle, run?.finished, id]);
  const action = async (path: string, body: unknown = {}) => {
    if (busy) return;
    setBusy(true);
    setMoveError("");
    try {
      const updated = await post<Run>(`/training/runs/${id}/${path}/`, body);
      setRun(updated);
      setStep(null);
      if (updated.puzzle_done) await refresh();
    } catch (e) {
      setMoveError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const stop = async () => {
    if (busy) return;
    setBusy(true);
    setMoveError("");
    try {
      setRun(await api<Run>(`/training/runs/${id}/`, { method: "DELETE" }));
      await refresh();
    } catch (e) {
      setMoveError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  if (loading || (data && !run)) return <Loading count={2} />;
  if (error || !run)
    return (
      <ErrorMessage message={error || "Mashq topilmadi."} onRetry={reload} />
    );
  let fen = run.puzzle?.fen;
  if (step !== null && run.solution) {
    const board = new Chess(run.solution.fen);
    for (const move of run.solution.moves.slice(0, step)) {
      board.move({
        from: move.slice(0, 2),
        to: move.slice(2, 4),
        promotion: move[4],
      });
    }
    fen = board.fen();
  }
  const clock = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  return (
    <>
      {!embedded && <h1 className="sr-only">{modeName(run.mode)}</h1>}
      <div className="training-top">
        <Link
          to={run.mode === "race" ? "/puzzles/race" : "/puzzles"}
          className="back-link"
        >
          <Icon name="ChevronLeft" size={16} />
          {run.mode === "race" ? "Yangi poyga" : "Barcha mashqlar"}
        </Link>
        {run.mode !== "race" && <Pill>{modeName(run.mode)}</Pill>}
        <Button
          size="small"
          color="inherit"
          onClick={stop}
          disabled={run.finished || busy}
        >
          Mashqni yakunlash
        </Button>
      </div>
      <div className="training-layout puzzle-workspace">
        <div className="training-board-wrap">
          <div className="board-players">
            <span>
              <span
                className={
                  run.puzzle?.color === "black" ? "black-dot" : "white-dot"
                }
              />
              {run.puzzle?.color === "black" ? "Qora" : "Oq"} yuradi
            </span>
            <span>Vaziyat #{run.position}</span>
            {run.expires_at && !run.finished && (
              <span
                className={
                  "training-mobile-clock" + (remaining <= 20 ? " time-low" : "")
                }
                role="timer"
                aria-label="Qolgan vaqt"
              >
                <Icon name="Clock3" size={15} />
                {clock}
              </span>
            )}
          </div>
          {!fen && run.starts_at && (
            <div className="race-countdown">
              <Icon name="Zap" size={45} />
              <h2>Poyga boshlanmoqda…</h2>
              <p>Barcha ishtirokchilar bir vaqtda boshlaydi.</p>
            </div>
          )}
          {fen && (
            <Board
              fen={fen}
              lastMove={
                step !== null ? run.solution?.moves[step - 1] : run.last_move
              }
              orientation={run.puzzle?.color}
              disabled={
                busy ||
                run.puzzle_done ||
                run.finished ||
                (!!run.starts_at &&
                  new Date(run.starts_at).getTime() > Date.now())
              }
              onMove={(uci) => action("move", { move: uci })}
            />
          )}
          <div className="board-foot">
            <span>
              <Icon name="Shield" size={14} />
              Donani suring yoki ikki katakni bosing
            </span>
            <span>
              {run.mode === "practice" ? "Reytingli mashq" : "Shaxsiy mashq"}
            </span>
          </div>
        </div>
        <Paper component="aside" className="training-panel">
          <div className="training-panel-heading">
            <span className="overline">{modeName(run.mode)}</span>
            <Icon
              name={modes.find((m) => m.key === run.mode)?.icon || "Target"}
              size={28}
            />
          </div>
          <div className="training-stat-main">
            {run.expires_at ? (
              <>
                <span>QOLGAN VAQT</span>
                <strong className={remaining <= 20 ? "time-low" : ""}>
                  {clock}
                </strong>
              </>
            ) : (
              <>
                <span>YECHILGAN PUZZLE</span>
                <strong>
                  {run.score}
                  <small>ta</small>
                </strong>
              </>
            )}
          </div>
          <div className="training-stats">
            <div>
              <strong>{run.score}</strong>
              <span>To‘g‘ri</span>
            </div>
            <div>
              <strong>{run.mistakes}</strong>
              <span>Xato</span>
            </div>
            <div>
              <strong>
                {run.mode === "practice" ? run.rating : run.combo}
              </strong>
              <span>{run.mode === "practice" ? "Reyting" : "Combo"}</span>
            </div>
          </div>
          {run.solution && (
            <div className="solution">
              <span className="overline">YECHIMNI TUSHUNING</span>
              <p>{run.solution.explanation}</p>
              <div className="solution-moves">
                <ButtonBase
                  className={step === 0 ? "active" : ""}
                  onClick={() => setStep(0)}
                  aria-label="Boshlang‘ich vaziyat"
                >
                  <Icon name="RotateCcw" size={14} />
                </ButtonBase>
                {run.solution.san.map((m, i) => (
                  <ButtonBase
                    className={step === i + 1 ? "active" : ""}
                    onClick={() => setStep(i + 1)}
                    key={i}
                  >
                    {m}
                  </ButtonBase>
                ))}
              </div>
              <small className="muted">
                Yurish ustiga bosib doskada ko‘ring.
              </small>
              <Button
                component={Link}
                to={analysisLink(run.solution.fen)}
                fullWidth
                variant="outlined"
                sx={{ mt: 2 }}
              >
                Tahlilda sinab ko‘rish
                <Icon name="Search" size={16} />
              </Button>
              {run.solution.source_url && (
                <a
                  className="source-link"
                  href={run.solution.source_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Asl partiya · Lichess
                  <Icon name="ExternalLink" size={13} />
                </a>
              )}
            </div>
          )}
        </Paper>
        <Paper
          component="section"
          className="puzzle-flow panel"
          aria-label="Mashq amallari"
          aria-busy={busy}
        >
          <ErrorMessage message={moveError} />
          {run.puzzle_done && !run.finished && (
            <Alert severity={run.correct === false ? "info" : "success"}>
              {run.correct === false
                ? "Bu vaziyatni keyin yana mashq qiling."
                : "Yaxshi topdingiz! Yechim g‘oyasini eslab qoling."}
            </Alert>
          )}
          {run.finished ? (
            <div className="run-finished">
              <Icon name="Flag" size={30} />
              <h2>Mashq yakunlandi.</h2>
              <p>
                {run.score} ta yechim · {run.mistakes} ta xato
              </p>
              <Button variant="contained" fullWidth onClick={onRestart}>
                Yana mashq qilish
                <Icon name="RotateCcw" size={17} />
              </Button>
              <Button component={Link} to="/dashboard" fullWidth>
                Natijalarimni ko‘rish
              </Button>
            </div>
          ) : (
            <div className="training-next">
              {run.puzzle_done ? (
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={busy}
                  onClick={() => action("next")}
                >
                  Keyingi puzzle
                  <Icon name="ArrowRight" size={18} />
                </Button>
              ) : (
                <>
                  <h3>Eng kuchli davomni toping.</h3>
                  <p className="muted">
                    Avval raqibning tahdidini, keyin shoh berishlar va
                    olishlarni tekshiring.
                  </p>
                  <Button
                    fullWidth
                    variant="outlined"
                    disabled={busy || !fen}
                    onClick={() => action("reveal")}
                  >
                    Yechimni ochish
                  </Button>
                  <small className="muted">
                    Yechimni ochish muvaffaqiyatsiz urinish sifatida saqlanadi.
                  </small>
                </>
              )}
            </div>
          )}
        </Paper>
      </div>
    </>
  );
}

export default function PuzzlesPage() {
  const [params, setParams] = useSearchParams();
  const { ensureUser } = useSession();
  const { data, loading, error, reload } =
    useResource<TrainingCatalog>("/training/");
  const theme = params.get("theme") || "all";
  const setTheme = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === "all") next.delete("theme");
    else next.set("theme", value);
    setParams(next);
  };
  const [busy, setBusy] = useState(false);
  const [startError, setStartError] = useState("");
  const selected = modes.some((mode) => mode.key === params.get("mode"))
    ? params.get("mode")!
    : "practice";
  const availableThemes: TrainingCatalog["themes"] = (
    data?.themes || [{ key: "all", title: "Aralash", count: 0 }]
  ).filter((t) => t.key === "all" || t.count > 0);
  const activeTheme = availableThemes.some((item) => item.key === theme)
    ? theme
    : "all";
  const topic = availableThemes.find((item) => item.key === activeTheme);
  const runId = params.get("run");
  const begin = async (mode: string) => {
    setBusy(true);
    setStartError("");
    try {
      await ensureUser();
      const run = await post<Run>("/training/start/", {
        mode,
        theme: activeTheme,
      });
      setParams({
        mode,
        run: run.id,
        ...(activeTheme === "all" ? {} : { theme: activeTheme }),
      });
    } catch (e) {
      setStartError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  if (runId)
    return (
      <TrainingSession
        key={runId}
        id={runId}
        onRestart={() =>
          setParams({
            mode: selected,
            ...(activeTheme === "all" ? {} : { theme: activeTheme }),
          })
        }
      />
    );
  return (
    <>
      <PageIntro
        eyebrow="KUNDALIK MASHG‘ULOT"
        title="Shaxmat mashqlari."
        description="Bir vaziyatni puxta hisoblang yoki tezkor rejimda o‘zingizni sinang."
        action={
          <div className="catalog-count">
            <strong>{data?.total.toLocaleString() || "…"}</strong>
            <span>saralangan puzzle</span>
          </div>
        }
      />
      <ErrorMessage
        message={error || startError}
        onRetry={error ? reload : undefined}
      />
      {loading && <Loading />}
      <div className="puzzles-layout">
        <div className="puzzle-modes">
          {modes.map((mode) => (
            <ButtonBase
              key={mode.key}
              className={`puzzle-mode-option ${selected === mode.key ? "selected" : ""}`}
              aria-pressed={selected === mode.key}
              onClick={() =>
                setParams({
                  mode: mode.key,
                  ...(activeTheme === "all" ? {} : { theme: activeTheme }),
                })
              }
            >
              <span className="mode-icon" style={{ background: mode.color }}>
                <Icon name={mode.icon} size={25} />
              </span>
              <span>
                <strong>{mode.title}</strong>
                <small>{mode.subtitle}</small>
              </span>
              <Icon name="ChevronRight" size={18} />
            </ButtonBase>
          ))}
          <Link className="race-link" to="/puzzles/race">
            <Icon name="Users" />
            Do‘stlar bilan puzzle poygasi
            <Icon name="ArrowUpRight" size={16} />
          </Link>
        </div>
        <Paper component="div" className="puzzle-start-card" id="puzzle-setup">
          <Pill>{modes.find((m) => m.key === selected)?.tag}</Pill>
          <h2>{modeName(selected)}</h2>
          <p>{modes.find((m) => m.key === selected)?.description}</p>
          {selected !== "daily" && (
            <div className="theme-select">
              <label htmlFor="puzzle-theme">Mavzu</label>
              <Select
                id="puzzle-theme"
                value={activeTheme}
                onChange={(e) => setTheme(e.target.value)}
                size="small"
                fullWidth
                inputProps={{ "aria-label": "Puzzle mavzusi" }}
              >
                {availableThemes.map((t) => (
                  <MenuItem value={t.key} key={t.key}>
                    {t.title} · {t.count}
                  </MenuItem>
                ))}
              </Select>
            </div>
          )}
          {selected !== "daily" && topic?.description && (
            <div className="puzzle-topic-note">
              <strong>{topic.title}</strong>
              <p>{topic.description}</p>
              <small>{topic.focus}</small>
              {topic.guide && (
                <Link to={"/guides/" + topic.guide}>
                  G‘oyani misolda ko‘rish
                  <Icon name="ArrowUpRight" size={14} />
                </Link>
              )}
            </div>
          )}
          <Button
            variant="contained"
            size="large"
            fullWidth
            disabled={busy || !data?.total}
            onClick={() => begin(selected)}
          >
            {busy ? "Tayyorlanmoqda…" : "Mashqni boshlash"}
            <Icon name="ArrowUpRight" />
          </Button>
          <small className="muted">
            Mehmon sifatida ham boshlashingiz mumkin. Natijalar profilingizda
            saqlanadi.
          </small>
        </Paper>
      </div>
      {data && (
        <section
          className="topic-explorer"
          aria-labelledby="topic-explorer-title"
        >
          <div className="topic-explorer-heading">
            <span className="overline">Bitta mavzu — aniq maqsad</span>
            <h2 id="topic-explorer-title">
              Bugun qaysi ko‘nikmani mashq qilasiz?
            </h2>
            <p className="muted">
              Avval g‘oyani tushuning, keyin shu mavzuda bir nechta vaziyatni
              mustaqil yeching.
            </p>
          </div>
          <div className="topic-cards">
            {data.themes
              .filter(
                (item) =>
                  [
                    "mateIn1",
                    "fork",
                    "pin",
                    "hangingPiece",
                    "endgame",
                    "promotion",
                  ].includes(item.key) && item.count > 0,
              )
              .map((item) => (
                <Paper
                  component={Link}
                  key={item.key}
                  to={"/puzzles?mode=practice&theme=" + item.key}
                  onClick={() =>
                    requestAnimationFrame(() =>
                      document
                        .getElementById("puzzle-setup")
                        ?.scrollIntoView({ block: "start" }),
                    )
                  }
                  className={
                    activeTheme === item.key
                      ? "topic-card selected"
                      : "topic-card"
                  }
                >
                  <div>
                    <h3>{item.title}</h3>
                    <Icon name="ArrowUpRight" size={17} />
                  </div>
                  <p>{item.description}</p>
                  <span>{item.count} ta puzzle</span>
                </Paper>
              ))}
          </div>
        </section>
      )}
      <div className="info-callout">
        <Icon name="Lightbulb" />
        <p>Qisqa va izchil mashq uchun 20 daqiqalik reja.</p>
        <Link to="/guides/20-daqiqalik-mashgulot">
          Rejani ochish
          <Icon name="ArrowUpRight" size={15} />
        </Link>
      </div>
    </>
  );
}
