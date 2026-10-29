import { Chess } from "chess.js";

export function replayFen(start: string, moves: string[], count: number) {
  const board = new Chess(start);
  for (const move of moves.slice(0, count))
    board.move({
      from: move.slice(0, 2),
      to: move.slice(2, 4),
      promotion: move[4],
    });
  return board.fen();
}

export function normalizeFen(value: string) {
  return new Chess(value.trim()).fen();
}

export function movePrefix(start: string, index: number) {
  const fields = start.split(" ");
  const ply = (Number(fields[5]) - 1) * 2 + (fields[1] === "b" ? 1 : 0) + index;
  const number = Math.floor(ply / 2) + 1;
  return ply % 2 === 0 ? `${number}. ` : index === 0 ? `${number}... ` : "";
}

export function analysisPgn(
  start: string,
  moves: string[],
  headers: Record<string, string> = {},
) {
  const board = new Chess(start);
  for (const move of moves)
    board.move({
      from: move.slice(0, 2),
      to: move.slice(2, 4),
      promotion: move[4],
    });
  for (const [key, value] of Object.entries({
    Event: "Rokirovka tahlili",
    White: "Oq",
    Black: "Qora",
    ...headers,
  })) {
    if (key !== "FEN" && key !== "SetUp") board.setHeader(key, value);
  }
  board.setHeader(
    "Result",
    board.isCheckmate()
      ? board.turn() === "w"
        ? "0-1"
        : "1-0"
      : board.isDraw()
        ? "1/2-1/2"
        : headers.Result || "*",
  );
  return board.pgn({ maxWidth: 80 });
}

export function clockText(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
export function scoreText(cp: number | null, mate: number | null) {
  return mate !== null
    ? `M${mate}`
    : cp !== null
      ? `${cp >= 0 ? "+" : ""}${(cp / 100).toFixed(2)}`
      : "—";
}
