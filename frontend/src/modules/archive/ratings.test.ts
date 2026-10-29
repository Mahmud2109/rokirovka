import { describe, it, expect } from "vitest";
import {
  filterWorldRatings,
  ratingHistory,
  ratingNumber,
  validDiscipline,
  ratingPeriod,
  checkedLabel,
} from "./ratings";
import type { PlayerDetail, WorldRating } from "./types";

const row = (overrides: Partial<WorldRating>): WorldRating => ({
  rank: 1,
  fide_id: "1",
  name: "First Player",
  federation: "NOR",
  rating: 2800,
  born: 1990,
  expected_rating: 2800,
  expected_rank: 1,
  ...overrides,
});
describe("World rating views", () => {
  it("uses actual Uzbek month names even when the browser locale has incomplete month data", () => {
    expect(ratingPeriod("2026-10-01")).toBe("2026-yil oktabr");
    expect(checkedLabel("2026-10-28T21:20:00Z")).toBe("29 oktabr, 02:20");
  });
  it("orders projections without changing official ranks or the source array", () => {
    const rows = [
      row({ rank: 3, rating: 2770, expected_rating: 2810, expected_rank: 1 }),
      row({
        fide_id: "2",
        rank: 1,
        rating: 2800,
        expected_rating: 2790,
        expected_rank: 2,
      }),
    ];
    expect(
      filterWorldRatings(rows, "", "all", true).map((r) => r.rating),
    ).toEqual([2770, 2800]);
    expect(
      filterWorldRatings(rows, "", "all", false).map((r) => r.rank),
    ).toEqual([1, 3]);
    expect(rows[0].rank).toBe(3);
  });
  it("keeps an unavailable expected rating empty, after actual projections", () => {
    const result = filterWorldRatings(
      [
        row({ expected_rating: null }),
        row({ fide_id: "2", rating: 2600, expected_rating: 2600.7 }),
      ],
      "",
      "all",
      true,
    );
    expect(result[1].expected_rating).toBeNull();
    expect(ratingNumber(result[1].expected_rating)).toBe("—");
    expect(ratingNumber(result[0].expected_rating)).toBe("2600.7");
  });
  it("combines federation and name/ID search while preserving the original ranking", () => {
    const rows = [
      row({
        rank: 4,
        fide_id: "14205483",
        name: "Sindarov, Javokhir",
        federation: "UZB",
      }),
      row({
        rank: 5,
        fide_id: "14204118",
        name: "Abdusattorov, Nodirbek",
        federation: "UZB",
      }),
      row({ rank: 1, fide_id: "1503014", name: "Carlsen, Magnus" }),
    ];
    expect(
      filterWorldRatings(rows, "nodirbek", "UZB", false).map((r) => r.rank),
    ).toEqual([5]);
    expect(filterWorldRatings(rows, "14205483", "all", false)).toHaveLength(1);
    expect(filterWorldRatings(rows, "carlsen", "UZB", false)).toEqual([]);
  });
  it("validates the supported time controls", () => {
    expect(validDiscipline("rapid")).toBe("rapid");
    expect(validDiscipline("bullet")).toBe("standard");
    expect(validDiscipline(null)).toBe("standard");
  });
});
describe("Player rating history", () => {
  const history: PlayerDetail["history"] = [
    {
      period: "2025-12-01",
      standard: 2700,
      rapid: null,
      blitz: 2600,
      source_url: "https://ratings.fide.com/",
    },
    {
      period: "2026-01-01",
      standard: 2710,
      rapid: 2650,
      blitz: 2610,
      source_url: "https://ratings.fide.com/",
    },
    {
      period: "2026-06-01",
      standard: 2720,
      rapid: 2660,
      blitz: 2620,
      source_url: "https://ratings.fide.com/",
    },
    {
      period: "2026-10-01",
      standard: 2780,
      rapid: null,
      blitz: 2819,
      source_url: "https://ratings.fide.com/",
    },
  ];
  it("selects calendar months across year boundaries rather than the last N available points", () => {
    expect(ratingHistory(history, "standard", 6).map((r) => r.period)).toEqual([
      "2026-06-01",
      "2026-10-01",
    ]);
    expect(ratingHistory(history, "standard", 12)).toHaveLength(4);
  });
  it("does not turn missing ratings into zeros or extend a period to compensate for gaps", () => {
    expect(ratingHistory(history, "rapid", 6).map((r) => r.rapid)).toEqual([
      2660,
    ]);
    expect(ratingHistory(history, "rapid", 0).map((r) => r.rapid)).toEqual([
      2650, 2660,
    ]);
    expect(ratingHistory([], "blitz", 0)).toEqual([]);
  });
});
