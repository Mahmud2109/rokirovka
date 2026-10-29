export interface GuideSummary {
  slug: string;
  title: string;
  summary: string;
  category: string;
  icon: string;
  color: string;
  minutes: number;
  saved: boolean;
  example_count: number;
  check_count: number;
}
export interface StudyPosition {
  title: string;
  fen: string;
  moves: string[];
  san: string[];
  caption: string;
}
export interface StudyQuestion {
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
}
export interface Guide extends GuideSummary {
  sections: {
    title: string;
    text: string;
    items: string[];
    examples?: StudyPosition[];
    check?: StudyQuestion;
    source?: { title: string; url: string };
  }[];
  takeaways: string[];
  links: { title: string; to: string; icon: string }[];
  related: GuideSummary[];
}
