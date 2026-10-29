import { describe, expect, it } from "vitest";
import { safeReturnPath } from "./navigation";
describe("auth return destinations", () => {
  it("preserves a local lesson and query", () =>
    expect(
      safeReturnPath("/learn/otning-yurishi?review=1", "https://chess.test"),
    ).toBe("/learn/otning-yurishi?review=1"));
  it.each([
    null,
    "https://outside.test",
    "//outside.test",
    "/\\outside.test",
    "/login",
    "/LOGIN",
    "/register?next=/login",
    "/\n//outside.test",
  ])("rejects unsafe and looping destinations: %s", (value) =>
    expect(safeReturnPath(value, "https://chess.test")).toBe("/dashboard"),
  );
});
