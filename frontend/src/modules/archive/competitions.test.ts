import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { filterCompetitionSeasons } from "./competitions";
import type { Event, Season } from "./types";

const names: Record<string, string> = {
  abdusattorov: "Nodirbek Abdusattorov",
  sindarov: "Javohir Sindarov",
  yakubboev: "Nodirbek Yoqubboyev",
  vokhidov: "Shamsiddin Vohidov",
  khamdamova: "Afruza Hamdamova",
  kasimdzhanov: "Rustam Qosimjonov",
};
const events: Event[] = JSON.parse(
  readFileSync(
    new URL("../../../../content/events.json", import.meta.url),
    "utf-8",
  ),
).map((event: Event) => ({
  ...event,
  results: event.results.map((result) => ({
    ...result,
    name: result.name || names[result.player_slug!],
  })),
}));
const seasons: Season[] = [
  ...new Set(events.map((event) => event.start_date.slice(0, 4))),
].map((year) => ({
  slug: year,
  year: Number(year),
  title: year,
  description: "",
  events: events.filter((event) => event.start_date.startsWith(year)),
}));
const all = { year: "all", kind: "all", query: "" };
const slugs = (filters = all) =>
  filterCompetitionSeasons(seasons, filters).flatMap((season) =>
    season.events.map((event) => event.slug),
  );

describe("Competition archive discovery", () => {
  it("combines year, format and participant search across the expanded collection", () => {
    expect(slugs({ year: "2023", kind: "Rapid", query: "sindarov" })).toEqual([
      "asian-games-rapid-2023",
    ]);
    expect(slugs({ year: "2024", kind: "Yoshlar", query: "afruza" })).toEqual([
      "world-youth-2024",
    ]);
    expect(slugs({ ...all, query: "2004 qosimjonov" })).toEqual([
      "fide-world-championship-2004",
    ]);
  });
  it("finds Uzbek apostrophe variants, locations and participants without a local profile", () => {
    expect(slugs({ ...all, query: "2025 yoqubboyev" })).toContain(
      "world-cup-2025",
    );
    expect(slugs({ ...all, query: "o'zbekiston 2022" })).toEqual([
      "olympiad-2022",
    ]);
    expect(slugs({ ...all, query: "2023 omonova" })).toEqual([
      "asian-games-rapid-2023",
    ]);
    expect(slugs({ ...all, query: "malmyo" })).toEqual(["tepe-sigeman-2024"]);
  });
  it("drops empty seasons without changing the collection and restores all events on reset", () => {
    expect(
      filterCompetitionSeasons(seasons, {
        ...all,
        year: "2021",
        kind: "Blits",
      }),
    ).toEqual([]);
    expect(slugs({ ...all, query: "not-a-tournament" })).toEqual([]);
    expect(slugs()).toHaveLength(events.length);
    expect(seasons.flatMap((season) => season.events)).toHaveLength(
      events.length,
    );
  });
});
