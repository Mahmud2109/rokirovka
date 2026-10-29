export const stagePractice: Record<
  string,
  { title: string; to: string; icon: string }
> = {
  poydevor: { title: "Donalar bilan mashq", to: "/games", icon: "Grid2X2" },
  xavfsizlik: {
    title: "Dona xavfsizligini sinash",
    to: "/puzzles?mode=practice&theme=hangingPiece",
    icon: "Shield",
  },
  taktika: {
    title: "Taktik vaziyatlarni yechish",
    to: "/puzzles?mode=practice&theme=fork",
    icon: "Target",
  },
  debyut: {
    title: "Debyutni o‘yinda sinash",
    to: "/play?mode=computer",
    icon: "Swords",
  },
  endshpil: {
    title: "Endshpil vaziyatlari",
    to: "/puzzles?mode=practice&theme=endgame",
    icon: "Flag",
  },
  amaliyot: {
    title: "Partiyani tahlil qilish",
    to: "/analysis",
    icon: "Focus",
  },
};
export function bookReading(topics: string[]) {
  const text = topics.join(" ").toLocaleLowerCase();
  if (/endshpil|endgame/.test(text)) return "/guides/shoh-va-piyoda";
  if (/debyut|opening/.test(text)) return "/guides/debyutni-tushunish";
  if (/taktika|taktik|mot|hisoblash/.test(text))
    return "/guides/taktik-naqshlar";
  if (/tahlil|strategy|strategiya|reja|partiya/.test(text))
    return "/guides/xatodan-rejaga";
  return "/guides/birinchi-hafta";
}
