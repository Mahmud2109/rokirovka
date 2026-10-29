import { searchText } from "../../shared/text";
import type { MasterGame } from "./types";

export const eras = [
  { value: "all", title: "Barcha davrlar" },
  { value: "19", title: "XIX asr · 1801–1900" },
  { value: "20", title: "XX asr · 1901–2000" },
  { value: "21", title: "Zamonaviy · 2001-yildan" },
];
export const speeds = [
  { value: "all", title: "Barcha formatlar" },
  { value: "classical", title: "Klassik" },
  { value: "rapid", title: "Rapid" },
  { value: "blitz", title: "Blits" },
  { value: "casual", title: "Norasmiy" },
];

export function gameMatches(
  game: MasterGame,
  filters: {
    q: string;
    collection: string;
    player: string;
    era: string;
    topic: string;
    speed: string;
  },
) {
  if (filters.collection !== "all" && game.collection !== filters.collection)
    return false;
  if (
    filters.player !== "all" &&
    !game.players.some((p) => p.slug === filters.player)
  )
    return false;
  if (filters.speed !== "all" && game.details.speed !== filters.speed)
    return false;
  if (
    filters.era !== "all" &&
    Math.ceil(game.year / 100) !== Number(filters.era)
  )
    return false;
  if (filters.topic !== "all" && !game.details.topics?.includes(filters.topic))
    return false;
  const haystack = searchText(
    [
      game.white,
      game.black,
      game.details.title,
      game.event_title,
      game.year,
      game.summary,
      game.details.media_note,
      game.details.speed,
      speeds.find((s) => s.value === game.details.speed)?.title,
      ...game.players.map((p) => `${p.name} ${p.slug}`),
    ].join(" "),
  )
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
  const query = searchText(filters.q).normalize("NFD").replace(/\p{M}/gu, "");
  return query.split(" ").every((term) => haystack.includes(term));
}

export function masterGameLink(game: MasterGame, focus = false) {
  const params = new URLSearchParams({ master: game.slug });
  if (focus && game.details.focus_ply !== undefined)
    params.set("ply", String(game.details.focus_ply));
  return `/analysis?${params}`;
}

export function gameYear(game: Pick<MasterGame, "date" | "year">) {
  return game.year || Number(game.date?.slice(0, 4)) || "Yil noma’lum";
}
