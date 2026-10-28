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
