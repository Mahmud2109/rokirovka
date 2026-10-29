import { searchText } from "../../shared/text";
import type { Season } from "./types";

export function filterCompetitionSeasons(
  seasons: Season[],
  filters: { year: string; kind: string; query: string },
): Season[] {
  const words = searchText(filters.query).split(" ").filter(Boolean);
  return seasons
    .filter((season) => filters.year === "all" || season.slug === filters.year)
    .map((season) => ({
      ...season,
      events: season.events.filter((event) => {
        if (filters.kind !== "all" && event.kind !== filters.kind) return false;
        const searchable = searchText(
          [
            event.title,
            event.location,
            event.kind,
            event.summary,
            ...event.results.flatMap((result) => [
              result.name,
              result.player_slug || "",
              result.category,
              result.award,
            ]),
          ].join(" "),
        );
        return words.every((word) => searchable.includes(word));
      }),
    }))
    .filter((season) => season.events.length > 0);
}
