import type { Run } from "../../shared/types";

export function autoAdvanceDelay(
  run: Pick<Run, "mode" | "finished" | "puzzle_done" | "correct"> | null,
  enabled: boolean,
  reviewing: boolean,
): number | null {
  if (!run || run.finished || !run.puzzle_done || reviewing) return null;
  if (run.mode === "storm" || run.mode === "race")
    return run.correct === false ? 700 : 400;
  if (run.mode === "streak") return run.correct ? 650 : null;
  if (
    enabled &&
    run.correct &&
    (run.mode === "practice" || run.mode === "review")
  )
    return 1200;
  return null;
}
