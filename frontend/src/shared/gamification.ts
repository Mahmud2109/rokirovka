export interface RankInfo {
  id: string;
  label: string;
  minXp: number;
  icon: string;
  nextLabel: string | null;
  nextXp: number | null;
  progress: number;
  xp: number;
}

export const RANKS = [
  { id: "piyoda", label: "Piyoda", minXp: 0, icon: "♟" },
  { id: "ot", label: "Ot", minXp: 300, icon: "♞" },
  { id: "fil", label: "Fil", minXp: 900, icon: "♝" },
  { id: "rux", label: "Rux", minXp: 2000, icon: "♜" },
  { id: "farzin", label: "Farzin", minXp: 4000, icon: "♛" },
  { id: "grossmeyster", label: "Grossmeyster", minXp: 7500, icon: "♚" },
];

export function computeXp(stats?: {
  completed_lessons?: number;
  puzzles_solved?: number;
  storm_best?: number;
  streak?: number;
}): number {
  if (!stats) return 0;
  return (
    (stats.completed_lessons || 0) * 120 +
    (stats.puzzles_solved || 0) * 35 +
    (stats.storm_best || 0) * 25 +
    (stats.streak || 0) * 50
  );
}

export function getRankInfo(xp: number): RankInfo {
  const safeXp = Math.max(0, Math.round(xp));
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (safeXp >= RANKS[i].minXp) idx = i;
  }
  const cur = RANKS[idx];
  const next = RANKS[idx + 1] || null;
  const progress = next
    ? Math.min(
        100,
        Math.round(((safeXp - cur.minXp) / (next.minXp - cur.minXp)) * 100),
      )
    : 100;
  return {
    id: cur.id,
    label: cur.label,
    minXp: cur.minXp,
    icon: cur.icon,
    nextLabel: next ? next.label : null,
    nextXp: next ? next.minXp : null,
    progress,
    xp: safeXp,
  };
}

export interface WeeklyLeader {
  name: string;
  city: string;
  solved: number;
  xp: number;
  streak: number;
  isMe?: boolean;
}

export const WEEKLY_LEADERS_BASE: WeeklyLeader[] = [
  { name: "Sardor Alimov", city: "Toshkent", solved: 142, xp: 6420, streak: 19 },
  { name: "Madina Karimova", city: "Samarqand", solved: 128, xp: 5890, streak: 14 },
  { name: "Javohir Tursunov", city: "Farg‘ona", solved: 115, xp: 4980, streak: 11 },
  { name: "Behruz Qodirov", city: "Buxoro", solved: 96, xp: 4120, streak: 9 },
  { name: "Dilnoza Saidova", city: "Namangan", solved: 84, xp: 3560, streak: 7 },
];
