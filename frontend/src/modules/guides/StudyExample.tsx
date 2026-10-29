import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Alert, Button, IconButton, ButtonBase, Paper } from "@mui/material";
import Board from "../../shared/Board";
import { Icon } from "../../shared/Icon";
import { analysisLink } from "../../shared/training";
import { movePrefix, replayFen } from "../play/chess-utils";
import type { StudyPosition } from "./types";

export function StudyExample({ example }: { example: StudyPosition }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const replayable = example.moves.length > 0;
  const fen = useMemo(() => {
    try {
      return replayFen(example.fen, example.moves, index);
    } catch {
      return null;
    }
  }, [example.fen, example.moves, index]);
  if (!fen) return <Alert severity="info">Misolni hozir ochib bo‘lmadi.</Alert>;
  return (
    <Paper
      component="figure"
      className="study-example"
      aria-label={example.title}
    >
      <div className="study-example-heading">
        <span className="overline">Doskada ko‘ring</span>
        <h3>{example.title}</h3>
      </div>
      <div className="study-example-layout">
        <div className="study-example-board">
          <Board
            fen={fen}
            lastMove={example.moves[index - 1]}
            orientation={flipped ? "black" : "white"}
            disabled
            label={example.title + " — o‘quv doskasi"}
          />
          <div className="replay-controls">
            {replayable && (
              <IconButton
                aria-label={"Boshiga: " + example.title}
                disabled={index === 0}
                onClick={() => setIndex(0)}
              >
                <Icon name="RotateCcw" size={17} />
              </IconButton>
            )}
            {replayable && (
              <IconButton
                aria-label={"Oldingi yurish: " + example.title}
                disabled={index === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
              >
                <Icon name="ChevronLeft" size={19} />
              </IconButton>
            )}
            <span aria-live="polite">
              {replayable
                ? `${index} / ${example.moves.length}`
                : fen.split(" ")[1] === "w"
                  ? "Oq yuradi"
                  : "Qora yuradi"}
            </span>
            {replayable && (
              <IconButton
                aria-label={"Keyingi yurish: " + example.title}
                disabled={index === example.moves.length}
                onClick={() =>
                  setIndex((i) => Math.min(example.moves.length, i + 1))
                }
              >
                <Icon name="ChevronRight" size={19} />
              </IconButton>
            )}
            <IconButton
              aria-label={"Doskani aylantirish: " + example.title}
              onClick={() => setFlipped((value) => !value)}
            >
              <Icon name="Shuffle" size={17} />
            </IconButton>
          </div>
        </div>
        <figcaption>
          <p>{example.caption}</p>
          {replayable && (
            <div className="study-example-moves" aria-label="Misol yurishlari">
              {example.san.map((san, i) => (
                <ButtonBase
                  type="button"
                  key={i}
                  aria-pressed={index === i + 1}
                  onClick={() => setIndex(i + 1)}
                >
                  {movePrefix(example.fen, i)}
                  {san}
                </ButtonBase>
              ))}
            </div>
          )}
          <Button
            component={Link}
            variant="outlined"
            to={analysisLink(fen)}
            size="small"
          >
            Shu vaziyatni tahlilda ochish
            <Icon name="ArrowUpRight" size={15} />
          </Button>
          <small className="muted">
            Boshqa davomni tekshirish uchun pozitsiyani tahlil doskasida oching.
          </small>
        </figcaption>
      </div>
    </Paper>
  );
}
