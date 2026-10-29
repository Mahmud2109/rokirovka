import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Button, MenuItem, Select, Paper, ButtonBase } from "@mui/material";
import { PageIntro, ErrorMessage, Loading, Pill } from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import { useResource } from "../../shared/useResource";
import { useSession } from "../../app/Session";
import { post } from "../../shared/api";
import type { Run, TrainingCatalog } from "../../shared/types";
import { trainingName as modeName } from "../../shared/training";
import { TrainingSession } from "./TrainingSession";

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
        onRestart={async (mode) => {
          const run = await post<Run>("/training/start/", {
            mode,
            theme: activeTheme,
          });
          setParams({
            mode,
            run: run.id,
            ...(activeTheme === "all" ? {} : { theme: activeTheme }),
          });
        }}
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
