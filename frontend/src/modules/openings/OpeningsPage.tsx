import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { Chess } from "chess.js";
import { Alert, Button, Paper } from "@mui/material";
import Board from "../../shared/Board";
import { MiniBoard } from "../../shared/MiniBoard";
import { Icon } from "../../shared/Icon";
import { PageIntro, Pill } from "../../shared/ui";
import { OPENINGS, type OpeningDefinition } from "./openings";

const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

function fenAtStep(opening: OpeningDefinition, step: number): string {
  const game = new Chess();
  for (let i = 0; i < Math.min(step, opening.moves.length); i++) {
    const uci = opening.moves[i].uci;
    game.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci[4],
    });
  }
  return game.fen();
}

export default function OpeningsPage() {
  const { slug } = useParams();
  const active = OPENINGS.find((o) => o.slug === slug);

  if (active) {
    return <OpeningTrainer opening={active} />;
  }

  return (
    <>
      <PageIntro
        eyebrow="DEBYUTLAR"
        title="Debyutlar trenajyori."
        description="Mashhur debyutlarning g‘oyasini o‘rganing, asosiy chiziqlarni qadamma-qadam ko‘ring va doskada amaliyot qiling."
      />
      <div className="openings-grid">
        {OPENINGS.map((op) => {
          const previewFen = fenAtStep(op, Math.min(5, op.moves.length));
          return (
            <Paper
              component={Link}
              to={`/openings/${op.slug}`}
              className="opening-card"
              key={op.slug}
            >
              <div className="opening-card__board">
                <MiniBoard fen={previewFen} />
                <span className="opening-card__eco notranslate">{op.eco}</span>
              </div>
              <div className="opening-card__body">
                <div className="opening-card__meta">
                  <Pill>{op.level}</Pill>
                  <span>{op.side === "white" ? "Oq bilan" : "Qora bilan"}</span>
                </div>
                <h3>{op.title}</h3>
                <p>{op.subtitle}</p>
                <div className="opening-card__line notranslate">
                  {op.moves
                    .slice(0, 5)
                    .map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.${m.san}` : m.san))
                    .join(" ")}
                  …
                </div>
                <span className="training-card-link">
                  O‘rganish va mashq
                  <Icon name="ArrowRight" size={16} />
                </span>
              </div>
            </Paper>
          );
        })}
      </div>
    </>
  );
}

function OpeningTrainer({ opening }: { opening: OpeningDefinition }) {
  const [mode, setMode] = useState<"study" | "practice">("study");
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<{
    type: "idle" | "ok" | "error" | "done";
    text: string;
  }>({ type: "idle", text: "" });
  const [wrongCount, setWrongCount] = useState(0);

  // Reset cleanly when switching opening
  useEffect(() => {
    setStep(0);
    setMode("study");
    setWrongCount(0);
    setFeedback({ type: "idle", text: "" });
  }, [opening.slug]);

  const userTurnIndex = opening.side === "white" ? 0 : 1;

  // In practice mode, auto-play the opponent's book move smoothly
  useEffect(() => {
    if (mode !== "practice") return;
    if (step >= opening.moves.length) {
      setFeedback({
        type: "done",
        text: `Ajoyib! «${opening.title}» asosiy chizig‘ini xatosiz o‘tdingiz (+50 XP).`,
      });
      return;
    }
    const isOpponentTurn = step % 2 !== userTurnIndex;
    if (isOpponentTurn) {
      const t = window.setTimeout(() => {
        setStep((s) => s + 1);
      }, 420);
      return () => window.clearTimeout(t);
    }
  }, [mode, step, opening, userTurnIndex]);

  const fen = useMemo(() => fenAtStep(opening, step), [opening, step]);
  const lastMove = step > 0 ? opening.moves[step - 1] : null;
  const expectedMove = step < opening.moves.length ? opening.moves[step] : null;
  const isUserTurnInPractice =
    mode === "practice" &&
    step < opening.moves.length &&
    step % 2 === userTurnIndex;

  const handlePracticeMove = (uci: string) => {
    if (!isUserTurnInPractice || !expectedMove) return;
    const normalized = uci.slice(0, 4);
    const target = expectedMove.uci.slice(0, 4);
    if (normalized === target) {
      const nextStep = step + 1;
      setStep(nextStep);
      setFeedback({
        type: nextStep >= opening.moves.length ? "done" : "ok",
        text:
          nextStep >= opening.moves.length
            ? `Barakalla! «${opening.title}» to‘liq yakunlandi (+50 XP).`
            : `To‘g‘ri! ${expectedMove.san} — ${expectedMove.note}`,
      });
    } else {
      setWrongCount((c) => c + 1);
      setFeedback({
        type: "error",
        text: `Bu debyutning asosiy yurishi emas. Maslahat: ${expectedMove.san} (${expectedMove.uci.slice(0, 2)} → ${expectedMove.uci.slice(2, 4)}). ${expectedMove.note}`,
      });
    }
  };

  const switchMode = (nextMode: "study" | "practice") => {
    setMode(nextMode);
    setStep(0);
    setWrongCount(0);
    setFeedback({
      type: "idle",
      text:
        nextMode === "practice"
          ? `Siz ${opening.side === "white" ? "oq" : "qora"} donalarda o‘ynaysiz. Birinchi to‘g‘ri yurishni qiling!`
          : "",
    });
  };

  return (
    <>
      <div className="opening-back">
        <Link className="text-link" to="/openings">
          <Icon name="ArrowLeft" size={16} />
          Barcha debyutlar
        </Link>
      </div>

      <PageIntro
        eyebrow={`DEBYUT · ${opening.eco}`}
        title={opening.title}
        description={opening.subtitle}
        action={
          <div className="qp-tabs">
            <button
              type="button"
              className={mode === "study" ? "is-active" : ""}
              onClick={() => switchMode("study")}
            >
              <Icon name="BookOpen" size={16} />
              Tahlil
            </button>
            <button
              type="button"
              className={mode === "practice" ? "is-active" : ""}
              onClick={() => switchMode("practice")}
            >
              <Icon name="Target" size={16} />
              Amaliyot
            </button>
          </div>
        }
      />

      <div className="opening-studio">
        <Paper component="div" className="hero-board-shell opening-board-wrap">
          <div className="hero-board-title">
            <span>
              <span
                className={
                  opening.side === "white" ? "white-dot" : "black-dot"
                }
              />
              {mode === "practice"
                ? step >= opening.moves.length
                  ? "Mashq yakunlandi"
                  : isUserTurnInPractice
                    ? "Sizning yurishingiz"
                    : "Raqib javobi…"
                : `${step} / ${opening.moves.length} yurish`}
            </span>
            <span className="notranslate">{opening.eco}</span>
          </div>

          <Board
            fen={fen || START_FEN}
            orientation={opening.side}
            onMove={mode === "practice" ? handlePracticeMove : undefined}
            disabled={mode !== "practice" || !isUserTurnInPractice}
            label={`${opening.title} trenajyori`}
          />

          <div className="opening-controls">
            <Button
              size="small"
              variant="outlined"
              disabled={step === 0 || mode === "practice"}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <Icon name="ChevronLeft" size={18} />
              Oldingi
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => {
                setStep(0);
                setFeedback({ type: "idle", text: "" });
              }}
            >
              <Icon name="RotateCcw" size={16} />
              Boshidan
            </Button>
            <Button
              size="small"
              variant="contained"
              disabled={step >= opening.moves.length || mode === "practice"}
              onClick={() =>
                setStep((s) => Math.min(opening.moves.length, s + 1))
              }
            >
              Keyingi
              <Icon name="ChevronRight" size={18} />
            </Button>
          </div>
        </Paper>

        <div className="opening-info">
          <Paper component="div" className="panel opening-panel">
            <h3>Asosiy g‘oya</h3>
            <p>{opening.idea}</p>
            <ul className="opening-goals">
              {opening.goals.map((g) => (
                <li key={g}>
                  <Icon name="CheckCircle2" size={16} />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </Paper>

          {feedback.text && (
            <Alert
              severity={
                feedback.type === "error"
                  ? "warning"
                  : feedback.type === "done" || feedback.type === "ok"
                    ? "success"
                    : "info"
              }
            >
              {feedback.text}
            </Alert>
          )}

          <Paper component="div" className="panel opening-panel">
            <div className="opening-panel-head">
              <h3>Asosiy chiziq</h3>
              {mode === "practice" && (
                <small className="muted">Xatolar: {wrongCount}</small>
              )}
            </div>
            <div className="opening-moves">
              {opening.moves.map((m, i) => {
                const isDone = i < step;
                const isActive = i === step - 1;
                return (
                  <button
                    key={m.uci + i}
                    type="button"
                    className={
                      "opening-move-btn notranslate" +
                      (isActive ? " is-active" : isDone ? " is-done" : "")
                    }
                    onClick={() => {
                      if (mode === "study") setStep(i + 1);
                    }}
                  >
                    {i % 2 === 0 && <span>{i / 2 + 1}.</span>}
                    {mode === "practice" && !isDone ? "???" : m.san}
                  </button>
                );
              })}
            </div>
            {lastMove && mode === "study" && (
              <div className="opening-note">
                <strong className="notranslate">{lastMove.san}:</strong>{" "}
                {lastMove.note}
              </div>
            )}
            {mode === "study" && (
              <Button
                variant="contained"
                fullWidth
                sx={{ mt: 2 }}
                onClick={() => switchMode("practice")}
              >
                <Icon name="Target" size={17} />
                Amaliyot rejimini boshlash
              </Button>
            )}
            {mode === "practice" && step >= opening.moves.length && (
              <Button
                variant="contained"
                fullWidth
                sx={{ mt: 2 }}
                onClick={() => switchMode("practice")}
              >
                <Icon name="RotateCcw" size={17} />
                Yana mashq qilish
              </Button>
            )}
          </Paper>
        </div>
      </div>
    </>
  );
}
