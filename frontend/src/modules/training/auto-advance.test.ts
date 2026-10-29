import { describe, expect, it } from "vitest";
import { autoAdvanceDelay } from "./auto-advance";

const solved = {
  mode: "storm",
  puzzle_done: true,
  finished: false,
  correct: true,
};

describe("puzzle continuation rules", () => {
  it.each(["storm", "race"])(
    "%s continues automatically after success or failure, regardless of the learning preference",
    (mode) => {
      expect(autoAdvanceDelay({ ...solved, mode }, false, false)).toBe(400);
      expect(
        autoAdvanceDelay({ ...solved, mode, correct: false }, false, false),
      ).toBe(700);
    },
  );
  it("never moves away from an unfinished line", () => {
    expect(
      autoAdvanceDelay({ ...solved, puzzle_done: false }, true, false),
    ).toBeNull();
  });
  it.each(["practice", "review"])(
    "%s respects manual learning and keeps failed positions for review",
    (mode) => {
      expect(autoAdvanceDelay({ ...solved, mode }, true, false)).toBe(1200);
      expect(autoAdvanceDelay({ ...solved, mode }, false, false)).toBeNull();
      expect(
        autoAdvanceDelay({ ...solved, mode, correct: false }, true, false),
      ).toBeNull();
    },
  );
  it("keeps the current puzzle when its solution is being studied", () => {
    expect(autoAdvanceDelay(solved, true, true)).toBeNull();
  });
  it("continues a streak after success but stops on its terminal mistake", () => {
    expect(autoAdvanceDelay({ ...solved, mode: "streak" }, false, false)).toBe(
      650,
    );
    expect(
      autoAdvanceDelay(
        { ...solved, mode: "streak", correct: false, finished: true },
        true,
        false,
      ),
    ).toBeNull();
  });
  it("never continues a finished, daily, unknown or missing run", () => {
    expect(
      autoAdvanceDelay({ ...solved, finished: true }, true, false),
    ).toBeNull();
    expect(
      autoAdvanceDelay({ ...solved, mode: "daily" }, true, false),
    ).toBeNull();
    expect(
      autoAdvanceDelay({ ...solved, mode: "other" }, true, false),
    ).toBeNull();
    expect(autoAdvanceDelay(null, true, false)).toBeNull();
  });
});
