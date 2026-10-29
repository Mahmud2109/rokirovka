import { describe, expect, it } from "vitest";
import { initialTimeControl } from "./time-controls";

describe("restoring a time control from an authentication return URL", () => {
  it("defaults to 10 + 5 when no time is supplied", () => {
    expect(initialTimeControl(new URLSearchParams())).toEqual({
      minutes: 10,
      increment: 5,
    });
  });
  it("preserves a zero increment instead of applying a truthy default", () => {
    expect(
      initialTimeControl(new URLSearchParams("minutes=5&increment=0")),
    ).toEqual({ minutes: 5, increment: 0 });
  });
  it("keeps supported custom controls that are not one of the quick presets", () => {
    expect(
      initialTimeControl(new URLSearchParams("minutes=30&increment=15")),
    ).toEqual({ minutes: 30, increment: 15 });
  });
  it("rejects malformed, negative and unsupported times", () => {
    for (const query of [
      "minutes=abc&increment=NaN",
      "minutes=-5&increment=-1",
      "minutes=999&increment=999",
    ]) {
      expect(initialTimeControl(new URLSearchParams(query))).toEqual({
        minutes: 10,
        increment: 5,
      });
    }
  });
});
