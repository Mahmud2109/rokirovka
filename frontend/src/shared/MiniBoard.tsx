const symbols: Record<string, string> = {
  K: "♔",
  Q: "♕",
  R: "♖",
  B: "♗",
  N: "♘",
  P: "♙",
  k: "♚",
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
};
export function MiniBoard({
  fen,
  highlights = [],
}: {
  fen: string;
  highlights?: string[];
}) {
  const rows = fen.split(" ")[0].split("/");
  const pieces: { square: string; symbol: string; white: boolean }[] = [];
  rows.forEach((row, rank) => {
    let file = 0;
    for (const piece of row) {
      if (/\d/.test(piece)) file += Number(piece);
      else {
        pieces.push({
          square: String.fromCharCode(97 + file++) + (8 - rank),
          symbol: symbols[piece],
          white: piece === piece.toUpperCase(),
        });
      }
    }
  });
  return (
    <svg
      viewBox="0 0 160 160"
      width="160"
      height="160"
      className="mini-board"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={"mini-clip-" + pieces.map((p) => p.square).join("")}>
          <rect width="160" height="160" rx="6" />
        </clipPath>
      </defs>
      <g
        clipPath={
          "url(#mini-clip-" + pieces.map((p) => p.square).join("") + ")"
        }
      >
        {Array.from({ length: 64 }, (_, i) => {
          const square =
            String.fromCharCode(97 + (i % 8)) + (8 - Math.floor(i / 8));
          return (
            <rect
              key={i}
              x={(i % 8) * 20}
              y={Math.floor(i / 8) * 20}
              width="20"
              height="20"
              fill={
                highlights.includes(square)
                  ? "#cbdc86"
                  : (i + Math.floor(i / 8)) % 2
                    ? "#86a28a"
                    : "#edf0db"
              }
            />
          );
        })}
        {pieces.map((piece) => (
          <text
            key={piece.square}
            x={(piece.square.charCodeAt(0) - 97) * 20 + 10}
            y={(8 - Number(piece.square[1])) * 20 + 16}
            textAnchor="middle"
            fontSize="19"
            fontFamily="Georgia,serif"
            fill={piece.white ? "#fffef3" : "#23382a"}
            stroke={piece.white ? "#23382a" : "none"}
            strokeWidth=".35"
            paintOrder="stroke"
          >
            {piece.symbol}
          </text>
        ))}
      </g>
      {highlights.map((square) => (
        <circle
          key={square}
          cx={(square.charCodeAt(0) - 97) * 20 + 10}
          cy={(8 - Number(square[1])) * 20 + 10}
          r="3"
          fill="#294b36"
          opacity=".45"
        />
      ))}
    </svg>
  );
}
