import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import { replayFen, clockText } from "./chess-utils";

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
