export interface Player {
  slug: string;
  name: string;
  title: string;
  born: number;
  bio: string;
  color: string;
  fide_id: string;
  fide_url: string;
  rating: {
    period: string;
    standard: number | null;
    rapid: number | null;
    blitz: number | null;
    source_url: string;
  } | null;
}
export interface EventResult {
  name: string;
  player_slug: string | null;
  rank: number | null;
  score: string;
  award: string;
  category: string;
  source_url: string;
}
export interface Event {
  slug: string;
  title: string;
  kind: string;
  location: string;
  start_date: string;
  end_date: string;
  summary: string;
  source_url: string;
  verification: string;
  checked_on: string;
  results: EventResult[];
  games?: MasterGame[];
}
export interface MasterGame {
  slug: string;
  white: string;
  black: string;
  date: string;
  result: string;
  summary: string;
  source_url: string;
  event_title: string;
  start_fen?: string;
  moves?: string[];
  san?: string[];
  pgn?: string;
}
export interface Season {
  slug: string;
  title: string;
  year: number;
  description: string;
  events: Event[];
}
export interface Archive {
  players: Player[];
  seasons: Season[];
  games: MasterGame[];
}
export interface PlayerDetail extends Player {
  history: {
    period: string;
    standard: number | null;
    rapid: number | null;
    blitz: number | null;
    source_url: string;
  }[];
  results: {
    event: string;
    event_slug: string;
    date: string;
    rank: number | null;
    score: string;
    award: string;
    category: string;
    source_url: string;
  }[];
  games: MasterGame[];
}
