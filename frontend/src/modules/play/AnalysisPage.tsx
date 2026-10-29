import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { Alert, Button, TextField, IconButton } from "@mui/material";
import { Chess } from "chess.js";
import { PageIntro, ErrorMessage, Pill, Loading } from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import Board from "../../shared/Board";
import { api, post } from "../../shared/api";
import { useSession } from "../../app/Session";
import { replayFen, scoreText } from "./chess-utils";
import type { AnalysisLine, Game } from "./types";
import { usePageTitle } from "../../shared/usePageTitle";

export default function AnalysisPage() {
  const [params] = useSearchParams();
  const gameId = params.get("game"),
    masterId = params.get("master");
  const [loadingSource, setLoadingSource] = useState(!!(gameId || masterId));
  const [sourceError, setSourceError] = useState(false);
  const [sourceRevision, setSourceRevision] = useState(0);
  const analysisRequest = useRef<AbortController | null>(null);
  const { ensureUser } = useSession();
  const [start, setStart] = useState(new Chess().fen());
  const [moves, setMoves] = useState<string[]>([]);
  const [san, setSan] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [fenInput, setFenInput] = useState("");
  const [lines, setLines] = useState<AnalysisLine[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [flipped, setFlipped] = useState(false);
  const [source, setSource] = useState<{
    white: string;
    black: string;
    source_url?: string;
  } | null>(null);
  const fen = replayFen(start, moves, index);
  const position = new Chess(fen);
  usePageTitle(
    source ? `${source.white} — ${source.black}: tahlil` : "Tahlil doskasi",
  );
  useEffect(() => {
    setStart(new Chess().fen());
    setMoves([]);
    setSan([]);
    setIndex(0);
    setSource(null);
    setError("");
    setSourceError(false);
    setLoadingSource(!!(gameId || masterId));
    if (!gameId && !masterId) return;
    const controller = new AbortController();
    api<
      Omit<Game, "white" | "black"> & {
        source_url?: string;
        white: string | Game["white"];
        black: string | Game["black"];
      }
    >(gameId ? `/games/${gameId}/` : `/uzbekistan/games/${masterId}/`, {
      signal: controller.signal,
    })
      .then((data) => {
        if (controller.signal.aborted) return;
        if (gameId && data.status === "active" && data.mode !== "local") {
          setError(
            "Faol partiyaga tahlil yordami berilmaydi. Partiyani yakunlagach qayting.",
          );
          return;
        }
        setStart(data.start_fen);
        setMoves(data.moves);
        setSan(data.san);
        setIndex(0);
        setSource({
          white: typeof data.white === "string" ? data.white : data.white.name,
          black: typeof data.black === "string" ? data.black : data.black.name,
          source_url: data.source_url,
        });
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          setError(e.message);
          setSourceError(true);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingSource(false);
      });
    return () => controller.abort();
  }, [gameId, masterId, sourceRevision]);
  useEffect(() => {
    analysisRequest.current?.abort();
    analysisRequest.current = null;
    setBusy(false);
    setLines([]);
  }, [fen]);
  useEffect(() => () => analysisRequest.current?.abort(), []);
  const move = (uci: string) => {
    const board = new Chess(fen);
    const result = board.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci[4],
    });
    setMoves([...moves.slice(0, index), uci]);
    setSan([...san.slice(0, index), result.san]);
    setIndex(index + 1);
  };
  const analyze = async () => {
    const controller = new AbortController();
    analysisRequest.current?.abort();
    analysisRequest.current = controller;
    setBusy(true);
    setError("");
    try {
      await ensureUser();
      if (controller.signal.aborted) return;
      const data = await api<{ lines: AnalysisLine[] }>("/analysis/", {
        method: "POST",
        body: JSON.stringify({ fen }),
        signal: controller.signal,
      });
      if (!controller.signal.aborted) setLines(data.lines);
    } catch (e) {
      if (!controller.signal.aborted) setError((e as Error).message);
    } finally {
      if (analysisRequest.current === controller) {
        analysisRequest.current = null;
        setBusy(false);
      }
    }
  };
  const importPgn = async () => {
    try {
      const data = await post<{
        start_fen: string;
        moves: string[];
        san: string[];
        headers: Record<string, string>;
      }>("/pgn/import/", { pgn: input });
      setStart(data.start_fen);
      setMoves(data.moves);
      setSan(data.san);
      setIndex(0);
      setSource({ white: data.headers.White, black: data.headers.Black });
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const loadFen = () => {
    try {
      const board = new Chess(fenInput);
      setStart(board.fen());
      setMoves([]);
      setSan([]);
      setIndex(0);
      setSource(null);
      setError("");
    } catch {
      setError("FEN yozuvi noto‘g‘ri. Shohlar va yurish navbatini tekshiring.");
    }
  };
  return (
    <>
      <PageIntro
        eyebrow="G‘OYANI TEKSHIRING"
        title="Tahlil doskasi."
        description="Partiyangizni oching, variantlar sinang va Stockfish bilan tekshiring."
      />
      <ErrorMessage
        message={error}
        onRetry={
          sourceError
            ? () => setSourceRevision((value) => value + 1)
            : undefined
        }
      />
      <div className="training-layout">
        <div>
          {source && (
            <div className="analysis-players">
              <strong>
                {source.white} — {source.black}
              </strong>
              {source.source_url && (
                <a href={source.source_url} target="_blank" rel="noreferrer">
                  Manba
                  <Icon name="ExternalLink" size={13} />
                </a>
              )}
            </div>
          )}
          {loadingSource ? (
            <Loading count={1} />
          ) : (
            <Board
              fen={fen}
              onMove={move}
              orientation={flipped ? "black" : "white"}
            />
          )}
          <div className="replay-controls">
            <IconButton aria-label="Boshiga" onClick={() => setIndex(0)}>
              <Icon name="RotateCcw" size={18} />
            </IconButton>
            <IconButton
              aria-label="Oldingi yurish"
              disabled={index === 0 || loadingSource}
              onClick={() => setIndex(Math.max(0, index - 1))}
            >
              <Icon name="ChevronLeft" />
            </IconButton>
            <span>
              {index} / {moves.length}
            </span>
            <IconButton
              aria-label="Keyingi yurish"
              disabled={index === moves.length || loadingSource}
              onClick={() => setIndex(Math.min(moves.length, index + 1))}
            >
              <Icon name="ChevronRight" />
            </IconButton>
            <IconButton
              aria-label="Doskani aylantirish"
              onClick={() => setFlipped((x) => !x)}
            >
              <Icon name="Shuffle" size={18} />
            </IconButton>
          </div>
        </div>
        <aside className="analysis-sidebar">
          <section className="panel">
            <div className="engine-heading">
              <Icon name="Sparkles" />
              <strong>Stockfish</strong>
              <Pill>Pozitsiya tahlili</Pill>
            </div>
            <Button
              variant="contained"
              fullWidth
              onClick={analyze}
              disabled={busy || loadingSource || position.isGameOver()}
            >
              {busy ? "Hisoblanmoqda…" : "Vaziyatni tahlil qilish"}
              <Icon name="Focus" size={17} />
            </Button>
            {position.isGameOver() && (
              <Alert severity="info" sx={{ mt: 2 }}>
                Vaziyat yakunlangan:{" "}
                {position.isCheckmate()
                  ? "mot"
                  : position.isStalemate()
                    ? "pat, durang"
                    : "durang"}
                .
              </Alert>
            )}
            {lines.length > 0 && (
              <div className="engine-lines">
                {lines.map((line, i) => (
                  <div key={i}>
                    <strong>{scoreText(line.cp, line.mate)}</strong>
                    <span>
                      {line.san.join(" ")}
                      <small>Chuqurlik: {line.depth}</small>
                    </span>
                  </div>
                ))}
              </div>
            )}
            <small className="muted">
              Baho oq nuqtai nazaridan. Avval o‘zingiz variant tanlab, keyin
              tahlil bilan solishtiring.
            </small>
          </section>
          <section className="panel">
            <span className="overline">PARTIYA YURISHLARI</span>
            <div className="analysis-moves">
              {san.length ? (
                san.map((m, i) => (
                  <button
                    key={i}
                    onClick={() => setIndex(i + 1)}
                    className={index === i + 1 ? "active" : ""}
                  >
                    {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ""}
                    {m}
                  </button>
                ))
              ) : (
                <p className="muted">Doskada yuring yoki PGN yuklang.</p>
              )}
            </div>
          </section>
          <section className="panel import-panel">
            <TextField
              label="PGN matni"
              multiline
              minRows={3}
              maxRows={8}
              fullWidth
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={'[White "Oq"]\n[Black "Qora"]\n\n1. e4 e5 2. Nf3'}
            />
            <Button
              fullWidth
              variant="outlined"
              onClick={importPgn}
              disabled={!input.trim()}
            >
              PGN ochish
              <Icon name="Upload" size={16} />
            </Button>
            <TextField
              label="FEN pozitsiyasi"
              fullWidth
              size="small"
              value={fenInput}
              onChange={(e) => setFenInput(e.target.value)}
            />
            <Button fullWidth onClick={loadFen} disabled={!fenInput.trim()}>
              Pozitsiyani ochish
            </Button>
            <Button
              fullWidth
              color="inherit"
              onClick={() => {
                setStart(new Chess().fen());
                setMoves([]);
                setSan([]);
                setIndex(0);
                setSource(null);
                setError("");
              }}
            >
              Yangi doska
            </Button>
          </section>
        </aside>
      </div>
    </>
  );
}
