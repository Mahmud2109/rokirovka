import { expect, it } from "vitest";
import { searchText } from "./text";
it("matches Uzbek text typed with different keyboard apostrophes", () => {
  const variants = [
    "Qo‘sh hujum",
    "qo'sh hujum",
    "QOʻSH HUJUM",
    "Qo’sh   hujum",
    "Qoʼsh hujum",
  ];
  for (const value of variants) expect(searchText(value)).toBe("qosh hujum");
});
