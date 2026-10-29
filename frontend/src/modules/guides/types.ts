export interface GuideSummary {
  slug: string;
  title: string;
  summary: string;
  category: string;
  icon: string;
  color: string;
  minutes: number;
  saved: boolean;
}
export interface Guide extends GuideSummary {
  sections: { title: string; text: string; items: string[] }[];
  takeaways: string[];
  links: { title: string; to: string; icon: string }[];
  related: GuideSummary[];
}
