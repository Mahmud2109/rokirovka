import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import {
  analysisPgn,
  analysisVariation,
  movePrefix,
  normalizeFen,
  replayFen,
  clockText,
} from "./chess-utils";

describe("Replay preserves chess state at each cursor", () => {
  it("moves the king and rook together when replaying castling", () => {
    const moves = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "e1g1"];
    const before = new Chess(replayFen(new Chess().fen(), moves, 6));
    const after = new Chess(replayFen(new Chess().fen(), moves, 7));
    expect(before.get("e1")?.type).toBe("k");
    expect(after.get("g1")?.type).toBe("k");
    expect(after.get("f1")?.type).toBe("r");
    expect(after.get("h1")).toBeUndefined();
    expect(after.turn()).toBe("b");
  });
  it("retains underpromotion instead of replacing it with a queen", () => {
    const board = new Chess(
      replayFen("7k/P7/8/8/8/8/8/4K3 w - - 0 1", ["a7a8n"], 1),
    );
    expect(board.get("a8")?.type).toBe("n");
  });
  it("removes the passed pawn on an en passant capture", () => {
    const board = new Chess(
      replayFen("7k/8/8/3pP3/8/8/8/4K3 w - d6 0 2", ["e5d6"], 1),
    );
    expect(board.get("d5")).toBeUndefined();
    expect(board.get("d6")?.color).toBe("w");
    expect(board.get("e5")).toBeUndefined();
  });
  it("opening the start cursor does not apply future moves", () => {
    expect(replayFen(new Chess().fen(), ["e2e4"], 0)).toBe(new Chess().fen());
  });
});

describe("Server clock display", () => {
  it("never displays negative remaining time", () =>
    expect(clockText(-2000)).toBe("0:00"));
  it("keeps the final partial second visible until it expires", () =>
    expect(clockText(1)).toBe("0:01"));
  it("handles a minute boundary without a 60-second field", () =>
    expect(clockText(59999)).toBe("1:00"));
});

describe("Exploring analysis variations", () => {
  it("keeps the played prefix and replaces only the continuation without mutating the original line", () => {
    const original = ["e2e4", "e7e5", "g1f3", "b8c6"];
    const branch = analysisVariation(new Chess().fen(), original, 2, [
      "f1c4",
      "g8f6",
    ]);
    expect(branch.moves).toEqual(["e2e4", "e7e5", "f1c4", "g8f6"]);
    expect(branch.san).toEqual(["e4", "e5", "Bc4", "Nf6"]);
    expect(original).toEqual(["e2e4", "e7e5", "g1f3", "b8c6"]);
  });
  it("reconstructs castling rights before an engine continuation", () => {
    const start = new Chess().fen();
    const opening = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "d2d3"];
    const branch = analysisVariation(start, opening, 6, ["e1g1", "f8c5"]);
    const board = new Chess(replayFen(start, branch.moves, 8));
    expect(branch.san[6]).toBe("O-O");
    expect(board.get("g1")?.type).toBe("k");
    expect(board.get("f1")?.type).toBe("r");
    expect(board.get("h1")).toBeUndefined();
  });
  it("retains en passant state and removes the captured pawn", () => {
    const start = "7k/8/8/3pP3/8/8/8/4K3 w - d6 0 2";
    const branch = analysisVariation(start, [], 0, ["e5d6", "h8g7"]);
    const board = new Chess(replayFen(start, branch.moves, 2));
    expect(branch.san).toEqual(["exd6", "Kg7"]);
    expect(board.get("d5")).toBeUndefined();
    expect(board.get("d6")?.color).toBe("w");
  });
  it("keeps a custom black-to-move position and underpromotion", () => {
    const start = "4k3/8/8/8/8/8/p7/7K b - - 0 42";
    const branch = analysisVariation(start, [], 0, ["a2a1n"]);
    expect(branch.san).toEqual(["a1=N"]);
    const board = new Chess(replayFen(start, branch.moves, 1));
    expect(board.get("a1")?.type).toBe("n");
    expect(board.turn()).toBe("w");
  });
  it("rejects an illegal continuation without touching the source arrays", () => {
    const original = ["e2e4", "e7e5"];
    expect(() =>
      analysisVariation(new Chess().fen(), original, 1, ["e2e5"]),
    ).toThrow();
    expect(original).toEqual(["e2e4", "e7e5"]);
  });
  it("rejects invalid cursors and empty continuations", () => {
    for (const index of [-1, 2, 0.5])
      expect(() =>
        analysisVariation(new Chess().fen(), ["e2e4"], index, ["d2d4"]),
      ).toThrow();
    expect(() => analysisVariation(new Chess().fen(), [], 0, [])).toThrow();
  });
});

describe("Portable analysis positions and games", () => {
  it("exports a complete main line independently of the replay cursor", () => {
    const moves = ["e2e4", "e7e5", "g1f3"];
    const imported = new Chess();
    imported.loadPgn(
      analysisPgn(new Chess().fen(), moves, {
        White: "Oq o‘yinchi",
        Black: "Qora",
        Result: "0-1",
      }),
    );
    expect(imported.fen()).toBe(
      replayFen(new Chess().fen(), moves, moves.length),
    );
    expect(imported.getHeaders().White).toBe("Oq o‘yinchi");
    expect(imported.getHeaders().Result).toBe("0-1");
  });
  it("preserves a custom starting position, black to move and promotion in PGN", () => {
    const start = "4k3/8/8/8/8/8/p7/7K b - - 0 42";
    const imported = new Chess();
    imported.loadPgn(
      analysisPgn(start, ["a2a1n"], { FEN: new Chess().fen(), SetUp: "0" }),
    );
    expect(imported.getHeaders().FEN).toBe(start);
    expect(imported.getHeaders().SetUp).toBe("1");
    expect(imported.get("a1")?.type).toBe("n");
    expect(imported.turn()).toBe("w");
    expect(movePrefix(start, 0)).toBe("42... ");
    expect(movePrefix(start, 1)).toBe("43. ");
  });
  it("exports a checkmate with the actual result", () => {
    const imported = new Chess();
    imported.loadPgn(analysisPgn("7k/8/5KQ1/8/8/8/8/8 w - - 0 1", ["g6g7"]));
    expect(imported.isCheckmate()).toBe(true);
    expect(imported.getHeaders().Result).toBe("1-0");
  });
  it("accepts a valid linked FEN and rejects malformed positions", () => {
    const fen = "7k/8/5KQ1/8/8/8/8/8 w - - 0 1";
    expect(normalizeFen(`  ${fen}  `)).toBe(fen);
    expect(() => normalizeFen("bad-link")).toThrow();
    expect(() => normalizeFen("8/8/8/8/8/8/8/8 w - - 0 1")).toThrow();
  });
});
