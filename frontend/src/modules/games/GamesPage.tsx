import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Alert, Button, Paper } from "@mui/material";
import { useSession } from "../../app/Session";
import { useResource } from "../../shared/useResource";
import { PageIntro, ErrorMessage, Pill, Loading } from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import Board from "../../shared/Board";
import { MiniBoard } from "../../shared/MiniBoard";
import { api, post } from "../../shared/api";

const games = [
  {
    key: "coordinates",
    title: "Koordinatalar",
    icon: "Focus",
    color: "#dbe8ce",
    description:
      "Doska xaritasini yodda tuting. Aytilgan katakni tez va aniq toping.",
    tag: "DOSKANI TANISH",
  },
  {
    key: "knight",
    title: "Ot safari",
    icon: "Compass",
    color: "#d8d3eb",
    description: "Otni a1 dan h8 ga eng kam yurishda olib boring.",
    tag: "TASAVVUR VA YO‘L",
  },
  {
    key: "memory",
    title: "Doska xotirasi",
    icon: "Layers",
    color: "#cddfe8",
    description:
      "Vaziyatni besh soniya ko‘ring. Doska yopilgach donani eslang.",
    tag: "VIZUAL XOTIRA",
  },
  {
    key: "hanging",
    title: "Himoyasiz dona",
    icon: "Shield",
    color: "#f1dcb9",
    description: "Oq hujum qilayotgan, himoyasiz qolgan qora donani aniqlang.",
    tag: "XAVFNI KO‘RISH",
  },
  {
    key: "guess",
    title: "Grossmeyster yurishi",
    icon: "Crown",
    color: "#ead4c8",
    description:
      "Haqiqiy partiyada o‘ynalgan yurishni toping. O‘z fikringizni ustaning tanlovi bilan solishtiring.",
    tag: "USTADAN O‘RGANISH",
  },
  {
    key: "endgame",
    title: "Endshpil missiyasi",
    icon: "Flag",
    color: "#c6dfcf",
    description: "Rux va shoh bilan kompyuter himoyasini yengib, mot qo‘ying.",
    tag: "RUX BILAN MOT",
  },
];
const previews: Record<string, { fen: string; highlights?: string[] }> = {
  coordinates: { fen: "8/8/8/8/8/8/8/8", highlights: ["e4", "d5"] },
  knight: {
    fen: "8/8/8/8/8/8/8/N7",
    highlights: ["c2", "e3", "g4", "e5", "f7", "h8"],
  },
  memory: { fen: "7k/8/8/8/2B1P3/3P1N2/8/6K1" },
  hanging: { fen: "7k/8/8/3p4/8/8/8/3RK3", highlights: ["d5"] },
  guess: { fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R" },
  endgame: { fen: "7k/8/8/8/8/4K3/8/R7" },
};
interface Challenge {
  id: string;
  kind: string;
  score: number;
  finished: boolean;
  step: number;
  total: number;
  server_now: string;
  fen?: string;
  prompt?: string;
  target?: string;
  current?: string;
  visited?: string[];
  choices?: { value: string; label: string }[];
  preview_until?: string;
  hide_pieces?: boolean;
  source_url?: string;
  feedback?: { correct: boolean; message: string };
}
export default function GamesPage() {
  const [params, setParams] = useSearchParams();
  const { ensureUser, user } = useSession();
  const [statsRevision, setStatsRevision] = useState(0);
  const {
    data: stats,
    loading: statsLoading,
    error: statsError,
    reload: reloadStats,
  } = useResource<{ kind: string; played: number; best: number | null }[]>(
    "/drills/",
    `${user?.id || 0}:${statsRevision}`,
  );
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(0);
  const id = params.get("attempt");
  const [loadingAttempt, setLoadingAttempt] = useState(!!id);
  useEffect(() => {
    setError("");
    if (!id) {
      setChallenge(null);
      setLoadingAttempt(false);
      return;
    }
    const controller = new AbortController();
    setLoadingAttempt(true);
    api<Challenge>(`/drills/${id}/`, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted)
          setChallenge((current) =>
            current?.id === data.id && current.step > data.step
              ? current
              : data,
          );
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingAttempt(false);
      });
    return () => controller.abort();
  }, [id]);
  useEffect(() => {
    if (!challenge?.preview_until) return;
    const offset = new Date(challenge.server_now).getTime() - Date.now();
    const tick = () =>
      setPreview(
        Math.max(
          0,
          Math.ceil(
            (new Date(challenge.preview_until!).getTime() -
              Date.now() -
              offset) /
              1000,
          ),
        ),
      );
    tick();
    const timer = window.setInterval(tick, 200);
    return () => clearInterval(timer);
  }, [challenge?.preview_until]);
  const start = async (kind: string) => {
    setBusy(true);
    setError("");
    try {
      await ensureUser();
      const c = await post<Challenge>("/drills/", { kind });
      setChallenge(c);
      setParams({ attempt: c.id });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const answer = async (value: string) => {
    if (!challenge || busy || challenge.finished) return;
    setBusy(true);
    setError("");
    try {
      const updated = await post<Challenge>(`/drills/${challenge.id}/answer/`, {
        answer: value,
        step: challenge.step,
      });
      setChallenge(updated);
      if (updated.finished) setStatsRevision((value) => value + 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const current = games.find((g) => g.key === challenge?.kind);
  const memory = challenge?.kind === "memory";
  return (
    <>
      <PageIntro
        eyebrow="O‘QUV O‘YINLARI"
        title={current?.title || "O‘quv o‘yinlari"}
        description={
          current?.description ||
          "Diqqat, xotira va tasavvur uchun oltita qisqa doska o‘yini."
        }
        action={
          challenge ? (
            <Button
              variant="outlined"
              onClick={() => {
                setParams({});
                setChallenge(null);
              }}
            >
              Barcha o‘yinlar
            </Button>
          ) : undefined
        }
      />
      <ErrorMessage
        message={error || statsError}
        onRetry={statsError ? reloadStats : undefined}
      />
      {id && loadingAttempt && challenge?.id !== id ? (
        <Loading count={2} />
      ) : !challenge ? (
        <div className="educational-games">
          {games.map((game) => (
            <Paper
              component="article"
              className="educational-game"
              key={game.key}
            >
              <div
                className="educational-art"
                style={{ "--card-accent": game.color } as React.CSSProperties}
              >
                <span className="educational-symbol">
                  <Icon name={game.icon} size={26} />
                </span>
                <MiniBoard {...previews[game.key]} />
              </div>
              <div>
                <span className="overline">{game.tag}</span>
                <h2>{game.title}</h2>
                <p>{game.description}</p>
                <div className="drill-stats">
                  <span>
                    {statsLoading
                      ? "Natijalar yuklanmoqda…"
                      : statsError
                        ? "Natijalar yuklanmadi"
                        : `${stats?.find((s) => s.kind === game.key)?.played || 0} ta yakunlangan mashq`}
                  </span>
                  {typeof stats?.find((s) => s.kind === game.key)?.best ===
                    "number" && (
                    <strong>
                      Rekord:{" "}
                      {stats?.find((s) => s.kind === game.key)?.best || 0}
                    </strong>
                  )}
                </div>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => start(game.key)}
                  disabled={busy}
                >
                  O‘yinni boshlash
                  <Icon name="ArrowUpRight" size={17} />
                </Button>
              </div>
            </Paper>
          ))}
        </div>
      ) : (
        <div className="training-layout">
          <div className="drill-board">
            <div className="board-players">
              <span>
                {memory && preview > 0
                  ? `${preview} soniya · Doskani eslab qoling`
                  : challenge.prompt}
              </span>
            </div>
            {challenge.fen && (
              <Board
                fen={challenge.fen}
                onSquare={
                  ["coordinates", "knight", "hanging"].includes(challenge.kind)
                    ? (square) => answer(square)
                    : undefined
                }
                onMove={
                  challenge.kind === "endgame"
                    ? (move) => answer(move)
                    : undefined
                }
                highlighted={challenge.visited || []}
                disabled={busy || challenge.finished}
                hidePieces={memory && (preview === 0 || challenge.hide_pieces)}
              />
            )}
          </div>
          <Paper component="aside" className="panel drill-panel">
            <Pill>{current?.tag}</Pill>
            <div className="training-stat-main">
              <span>{challenge.kind === "knight" ? "YURISHLAR" : "OCHKO"}</span>
              <strong>
                {challenge.kind === "knight" ? challenge.step : challenge.score}
              </strong>
            </div>
            {challenge.feedback && (
              <Alert
                severity={challenge.feedback.correct ? "success" : "info"}
                sx={{ my: 2 }}
              >
                {challenge.feedback.message}
              </Alert>
            )}
            {challenge.finished ? (
              <div className="run-finished">
                <Icon name="CheckCircle2" size={30} />
                <h2>Mashq yakunlandi!</h2>
                <p>
                  Natija profilingizda saqlandi. O‘rgangan g‘oyangizni yana bir
                  bor eslang.
                </p>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => start(challenge.kind)}
                >
                  Yana mashq qilish
                  <Icon name="RotateCcw" size={16} />
                </Button>
              </div>
            ) : (
              <>
                <h3>
                  {memory && preview > 0
                    ? "Doskadagi oq donalarga qarang."
                    : challenge.prompt}
                </h3>
                {challenge.target && (
                  <div className="target-square">{challenge.target}</div>
                )}
                {challenge.choices && (
                  <div className="drill-choices">
                    {challenge.choices.map((choice) => (
                      <Button
                        key={choice.value}
                        variant="outlined"
                        onClick={() => answer(choice.value)}
                        disabled={busy || (memory && preview > 0)}
                      >
                        {choice.label}
                      </Button>
                    ))}
                  </div>
                )}
                <p className="muted drill-instructions">
                  {challenge.kind === "knight"
                    ? "Katakni bosib otni yurgizing. Eng qisqa yo‘l olti yurishdan iborat."
                    : challenge.kind === "coordinates"
                      ? "Donalarsiz doskada so‘ralgan katakni bosing."
                      : challenge.kind === "endgame"
                        ? "Shoh bilan raqibni cheklang, rux bilan uning maydonini qisqartiring. Patdan ehtiyot bo‘ling."
                        : memory
                          ? "Besh soniyadan keyin donalar yashiriladi. So‘ralgan katakdagi oq donani tanlang."
                          : "Vaziyatni ko‘rib, javobni tanlang."}
                </p>
                <span className="overline">
                  {challenge.step} / {challenge.total}{" "}
                  {challenge.kind === "knight" || challenge.kind === "endgame"
                    ? "yurish"
                    : "savol"}
                </span>
                {challenge.source_url && (
                  <a
                    className="source-link"
                    href={challenge.source_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Asl partiya manbasi
                    <Icon name="ExternalLink" size={13} />
                  </a>
                )}
              </>
            )}
          </Paper>
        </div>
      )}
    </>
  );
}
