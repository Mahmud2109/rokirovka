// Accurate Uzbek Latin -> Cyrillic transliteration for live UI script toggle
// Preserves chess coordinates/SAN, inputs, scripts, styles, and code blocks.

const DIGRAPHS: [RegExp, string][] = [
  [/O['‘’`ʻ]/g, "Ў"],
  [/o['‘’`ʻ]/g, "ў"],
  [/G['‘’`ʻ]/g, "Ғ"],
  [/g['‘’`ʻ]/g, "ғ"],
  [/SH/g, "Ш"],
  [/Sh/g, "Ш"],
  [/sh/g, "ш"],
  [/CH/g, "Ч"],
  [/Ch/g, "Ч"],
  [/ch/g, "ч"],
  [/YO/g, "Ё"],
  [/Yo/g, "Ё"],
  [/yo/g, "ё"],
  [/YU/g, "Ю"],
  [/Yu/g, "Ю"],
  [/yu/g, "ю"],
  [/YA/g, "Я"],
  [/Ya/g, "Я"],
  [/ya/g, "я"],
  [/YE/g, "Е"],
  [/Ye/g, "Е"],
  [/ye/g, "е"],
  [/TS/g, "Ц"],
  [/Ts/g, "Ц"],
  [/ts/g, "ц"],
];

const SINGLE: Record<string, string> = {
  A: "А", a: "а",
  B: "Б", b: "б",
  D: "Д", d: "д",
  F: "Ф", f: "ф",
  G: "Г", g: "г",
  H: "Ҳ", h: "ҳ",
  I: "И", i: "и",
  J: "Ж", j: "ж",
  K: "К", k: "к",
  L: "Л", l: "л",
  M: "М", m: "м",
  N: "Н", n: "н",
  O: "О", o: "о",
  P: "П", p: "п",
  Q: "Қ", q: "қ",
  R: "Р", r: "р",
  S: "С", s: "с",
  T: "Т", t: "т",
  U: "У", u: "у",
  V: "В", v: "в",
  X: "Х", x: "х",
  Y: "Й", y: "й",
  Z: "З", z: "з",
};

// Keep common technical words, acronyms, and chess notation untouched
const SKIP_TOKEN = /^(FIDE|ELO|PGN|FEN|UCI|XP|API|PWA|SMS|URL|QR|PDF|OK|Stockfish|Rokirovka|Telegram|Google|O-O|O-O-O|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?[+#]?)$/;

export function latinToCyrillic(input: string): string {
  if (!input || !/[A-Za-z]/.test(input)) return input;
  return input
    .split(/(\s+)/)
    .map((part) => {
      if (/^\s+$/.test(part) || !/[A-Za-z]/.test(part)) return part;
      const core = part.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
      if (SKIP_TOKEN.test(core)) return part;
      let s = part;
      for (const [re, rep] of DIGRAPHS) s = s.replace(re, rep);
      // Contextual E / e (э at word start or after vowel)
      s = s.replace(/(^|[\s([{"«„])E/g, "$1Э");
      s = s.replace(/(^|[\s([{"«„])e/g, "$1э");
      s = s.replace(/([АОУИЎЭаоуиўэ])E/g, "$1Э");
      s = s.replace(/([АОУИЎЭаоуиўэ])e/g, "$1э");
      s = s.replace(/E/g, "Е").replace(/e/g, "е");
      s = s.replace(/['‘’`ʻ]/g, "ъ");
      let out = "";
      for (const ch of s) out += SINGLE[ch] || ch;
      return out;
    })
    .join("");
}

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "INPUT", "TEXTAREA", "SELECT", "SVG", "PATH"]);
const ORIGINAL_TEXT = new WeakMap<Text, string>();

function shouldSkip(node: Node | null): boolean {
  let el: HTMLElement | null = node instanceof HTMLElement ? node : node?.parentElement || null;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (
      el.classList?.contains("notranslate") ||
      el.classList?.contains("chessboard") ||
      el.classList?.contains("brand-mark") ||
      el.dataset?.scriptSkip === "1"
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function applyScriptToTree(root: Node, script: "latn" | "cyrl") {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Text | null;
  while ((node = walker.nextNode() as Text | null)) {
    if (shouldSkip(node)) continue;
    const val = node.nodeValue || "";
    if (!val.trim()) continue;
    if (script === "cyrl") {
      if (!ORIGINAL_TEXT.has(node)) {
        ORIGINAL_TEXT.set(node, val);
      }
      const orig = ORIGINAL_TEXT.get(node) || val;
      const next = latinToCyrillic(orig);
      if (node.nodeValue !== next) node.nodeValue = next;
    } else if (ORIGINAL_TEXT.has(node)) {
      const orig = ORIGINAL_TEXT.get(node)!;
      if (node.nodeValue !== orig) node.nodeValue = orig;
    }
  }
}
