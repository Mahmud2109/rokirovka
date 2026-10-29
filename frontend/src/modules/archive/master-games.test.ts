import { readFileSync } from "node:fs";
import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { gameMatches, masterGameLink } from "./master-games";
import { replayFen, replayIndex } from "../play/chess-utils";
import type { MasterGame } from "./types";

const records = JSON.parse(
  readFileSync(
    new URL("../../../../content/master-games.json", import.meta.url),
    "utf-8",
  ),
);
const defaults = {
  q: "",
  collection: "all",
  player: "all",
  era: "all",
  topic: "all",
  speed: "all",
};
const fixture = (slug: string): MasterGame => {
  const record = records.find((r: { slug: string }) => r.slug === slug);
  return {
    ...record,
    collection: record.player_fide_ids.length ? "uzbek" : "world",
    event_title: record.details.event_name,
    players: record.player_fide_ids.includes("14203987")
      ? [{ slug: "yakubboev", name: "Nodirbek Yoqubboyev" }]
      : [],
  };
};

describe("Curated master games", () => {
  it("every published score is accepted by the browser's chess rules and preserves its result", () => {
    for (const record of records) {
      const board = new Chess();
      board.loadPgn(record.pgn);
      expect(board.getHeaders().Result, record.slug).toBe(record.result);
      expect(board.history().length, record.slug).toBeGreaterThan(
        record.details.focus_ply,
      );
    }
  });
  it("combines player, era, format, topic and word-independent search filters", () => {
    const game = fixture("yakubboev-sargissian-2025-world-cup");
    const filters = {
      ...defaults,
      player: "yakubboev",
      era: "21",
      speed: "classical",
      topic: "attack",
      q: "2025 yoqubboyev",
    };
    expect(gameMatches(game, filters)).toBe(true);
    expect(gameMatches(game, { ...filters, collection: "world" })).toBe(false);
    expect(gameMatches(game, { ...filters, speed: "blitz" })).toBe(false);
    expect(gameMatches(game, { ...filters, era: "20" })).toBe(false);
  });
  it("finds accented names without accents and distinguishes actual century boundaries", () => {
    const game = fixture("polgar-anand-1999");
    expect(gameMatches(game, { ...defaults, q: "polgar anand" })).toBe(true);
    expect(
      gameMatches({ ...game, year: 2000 }, { ...defaults, era: "20" }),
    ).toBe(true);
    expect(
      gameMatches({ ...game, year: 2001 }, { ...defaults, era: "20" }),
    ).toBe(false);
  });
  it("opens the same full game at the study cursor instead of replacing it with an isolated FEN", () => {
    const game = fixture("morphy-opera-1858");
    const url = new URL(masterGameLink(game, true), "https://chess.test");
    expect(url.searchParams.get("master")).toBe(game.slug);
    const board = new Chess();
    board.loadPgn(game.pgn!);
    const moves = board
      .history({ verbose: true })
      .map((m) => m.from + m.to + (m.promotion || ""));
    const count = replayIndex(url.searchParams.get("ply"), moves.length);
    const selected = new Chess(replayFen(new Chess().fen(), moves, count));
    expect(count).toBe(30);
    expect(selected.get("d7")?.type).toBe("n");
    expect(selected.move("Qb8+").san).toBe("Qb8+");
  });
  it("bounds malicious or stale cursor values without corrupting replay state", () => {
    for (const value of [null, "bad", "NaN", "Infinity", "-1", "1.5"])
      expect(replayIndex(value, 33)).toBe(0);
    expect(replayIndex("9999999", 33)).toBe(33);
    expect(replayIndex("30", 33)).toBe(30);
  });
});
