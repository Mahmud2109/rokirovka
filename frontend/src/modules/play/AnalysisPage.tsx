import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { Alert, Button, TextField, IconButton } from "@mui/material";
import { Chess } from "chess.js";
import { PageIntro, ErrorMessage, Pill, Loading } from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import Board from "../../shared/Board";
import { api } from "../../shared/api";
import { useSession } from "../../app/Session";
import {
  analysisPgn,
  movePrefix,
  normalizeFen,
  replayFen,
  scoreText,
} from "./chess-utils";
import type { AnalysisLine, Game } from "./types";
import { usePageTitle } from "../../shared/usePageTitle";
import { analysisLink } from "../../shared/training";

export default function AnalysisPage() {
  const [params] = useSearchParams();
  const gameId = params.get("game"),
    masterId = params.get("master"),
    linkedFen = params.get("fen");
  const [loadingSource, setLoadingSource] = useState(!!(gameId || masterId));
  const [sourceError, setSourceError] = useState(false);
  const [sourceRevision, setSourceRevision] = useState(0);
  const analysisRequest = useRef<AbortController | null>(null);
  const importRequest = useRef<AbortController | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const importVersion = useRef(0);
  const { ensureUser } = useSession();
  const [start, setStart] = useState(new Chess().fen());
  const [moves, setMoves] = useState<string[]>([]);
  const [san, setSan] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [fenInput, setFenInput] = useState("");
  const [lines, setLines] = useState<AnalysisLine[]>([]);
  const [busy, setBusy] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [flipped, setFlipped] = useState(false);
  const [source, setSource] = useState<{
    white: string;
    black: string;
    source_url?: string;
    headers?: Record<string, string>;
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
    setNotice("");
    setFenInput(linkedFen || "");
    importRequest.current?.abort();
    importVersion.current += 1;
    setImporting(false);
    setSourceError(false);
    setLoadingSource(!!(gameId || masterId));
    if (!gameId && !masterId) {
      if (linkedFen) {
        try {
          setStart(normalizeFen(linkedFen));
        } catch {
          setError("Havoladagi FEN noto‘g‘ri. To‘g‘ri pozitsiyani kiriting.");
        }
      }
      return;
    }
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
          headers: { Result: data.result || "*" },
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
  }, [gameId, masterId, linkedFen, sourceRevision]);
  useEffect(() => {
    analysisRequest.current?.abort();
    analysisRequest.current = null;
    setBusy(false);
    setLines([]);
  }, [fen]);
  useEffect(
    () => () => {
      analysisRequest.current?.abort();
      importRequest.current?.abort();
      importVersion.current += 1;
    },
    [],
  );
  useEffect(() => {
    const replayKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        loadingSource ||
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        target?.closest(
          "input, textarea, select, button, a, [contenteditable=true], [role=button], [role=dialog], [role=menu]",
        )
      )
        return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((value) => Math.max(0, value - 1));
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((value) => Math.min(moves.length, value + 1));
      }
    };
    window.addEventListener("keydown", replayKey);
    return () => window.removeEventListener("keydown", replayKey);
  }, [moves.length, loadingSource]);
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
    setNotice("");
    setSource((value) =>
      value ? { ...value, headers: { ...value.headers, Result: "*" } } : null,
    );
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
  const importPgn = async (text: string) => {
    const controller = new AbortController();
    importRequest.current?.abort();
    importRequest.current = controller;
    setImporting(true);
    setError("");
    setNotice("");
    try {
      const data = await api<{
        start_fen: string;
        moves: string[];
        san: string[];
        headers: Record<string, string>;
      }>("/pgn/import/", {
        method: "POST",
        body: JSON.stringify({ pgn: text }),
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setStart(data.start_fen);
      setMoves(data.moves);
      setSan(data.san);
      setIndex(0);
      setSource({
        white: data.headers.White || "Oq",
        black: data.headers.Black || "Qora",
        headers: data.headers,
      });
      setFenInput(data.start_fen);
      setSourceError(false);
      setError("");
      setNotice(`PGN ochildi · ${data.moves.length} yarim yurish.`);
    } catch (e) {
      if (!controller.signal.aborted) setError((e as Error).message);
    } finally {
      if (importRequest.current === controller) {
        importRequest.current = null;
        setImporting(false);
      }
    }
  };
  const openFile = async (file?: File) => {
    if (!file) return;
    const version = ++importVersion.current;
    if (file.size > 400000) {
      setError("PGN fayli 400 KB dan oshmasin.");
      return;
    }
    try {
      const text = await file.text();
      if (version !== importVersion.current) return;
      if (text.length > 100000) {
        setError("PGN matni 100 000 belgidan oshmasin.");
        return;
      }
      setInput(text);
      await importPgn(text);
    } catch {
      if (version === importVersion.current)
        setError("Faylni o‘qib bo‘lmadi. PGN matnini kiriting.");
    }
  };
  const loadFen = () => {
    try {
      setStart(normalizeFen(fenInput));
      setMoves([]);
      setSan([]);
      setIndex(0);
      setSource(null);
      setSourceError(false);
      setError("");
      setNotice("Pozitsiya ochildi.");
    } catch {
      setError("FEN yozuvi noto‘g‘ri. Shohlar va yurish navbatini tekshiring.");
    }
  };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(
        new URL(analysisLink(fen), window.location.origin).href,
      );
      setNotice("Pozitsiya havolasi nusxalandi.");
    } catch {
      setError("Havolani nusxalab bo‘lmadi. Brauzer ruxsatini tekshiring.");
    }
  };
  const download = () => {
    try {
      const text = analysisPgn(start, moves, {
        ...source?.headers,
        White: source?.white || "Oq",
        Black: source?.black || "Qora",
      });
      const url = URL.createObjectURL(
        new Blob([text], { type: "application/x-chess-pgn;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "rokirovka-tahlil.pgn";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice("Partiya PGN fayli sifatida saqlandi.");
    } catch {
      setError("PGN faylini tayyorlab bo‘lmadi. Pozitsiyani qayta oching.");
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
      {notice && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice("")}>
          {notice}
        </Alert>
      )}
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
              lastMove={moves[index - 1]}
              disabled={importing}
              onMove={move}
              orientation={flipped ? "black" : "white"}
            />
          )}
          <div className="replay-controls">
            <IconButton
              aria-label="Boshiga"
              disabled={index === 0 || loadingSource}
              onClick={() => setIndex(0)}
            >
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
          <div className="analysis-tools">
            <Button
              variant="outlined"
              onClick={share}
              disabled={loadingSource || importing}
            >
              <Icon name="Copy" size={16} />
              Pozitsiya havolasi
            </Button>
            <Button
              variant="outlined"
              onClick={download}
              disabled={loadingSource || importing}
            >
              <Icon name="Download" size={16} />
              PGN yuklab olish
            </Button>
          </div>
          <p className="analysis-keyboard muted">
            Yurishlarni ← va → tugmalari bilan ham ko‘rishingiz mumkin.
          </p>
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
              disabled={
                busy || importing || loadingSource || position.isGameOver()
              }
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
                    {movePrefix(start, i)}
                    {m}
                  </button>
                ))
              ) : (
                <p className="muted">Doskada yuring yoki PGN yuklang.</p>
              )}
            </div>
          </section>
          <section className="panel import-panel">
            <input
              ref={fileInput}
              type="file"
              accept=".pgn,application/x-chess-pgn,text/plain"
              hidden
              aria-label="PGN fayli"
              onChange={(event) => {
                void openFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <Button
              fullWidth
              variant="outlined"
              disabled={importing || loadingSource}
              onClick={() => fileInput.current?.click()}
            >
              <Icon name="Upload" size={16} />
              {importing ? "Ochilmoqda…" : "PGN faylini tanlash"}
            </Button>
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
              onClick={() => {
                importVersion.current += 1;
                void importPgn(input);
              }}
              disabled={!input.trim() || importing || loadingSource}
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
            <Button
              fullWidth
              onClick={loadFen}
              disabled={!fenInput.trim() || importing || loadingSource}
            >
              Pozitsiyani ochish
            </Button>
            <Button
              fullWidth
              color="inherit"
              disabled={importing || loadingSource}
              onClick={() => {
                setStart(new Chess().fen());
                setMoves([]);
                setSan([]);
                setIndex(0);
                setSource(null);
                setSourceError(false);
                setError("");
                setFenInput("");
                setNotice("");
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
