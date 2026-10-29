const names: Record<string, string> = {
  practice: "O‘z darajangizda",
  storm: "Puzzle Storm",
  streak: "Puzzle Streak",
  daily: "Bugungi puzzle",
  review: "Xatolardan o‘rganing",
  race: "Puzzle poygasi",
};
export const trainingName = (mode: string) => names[mode] || "Puzzle mashqi";
export const analysisLink = (fen: string) =>
  "/analysis?" + new URLSearchParams({ fen }).toString();
