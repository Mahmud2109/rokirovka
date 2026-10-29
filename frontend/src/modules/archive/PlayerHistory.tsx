import {
  Paper,
  ButtonBase,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
import { useState } from "react";
import { DataTable } from "../../shared/DataTable";
import {
  ratingHistory,
  ratingNumber,
  ratingPeriod,
  type Discipline,
} from "./ratings";
import type { PlayerDetail } from "./types";

export function PlayerHistory({
  player,
  discipline,
}: {
  player: PlayerDetail;
  discipline: Discipline;
}) {
  const [months, setMonths] = useState(12);
  const [hovered, setHovered] = useState<string | null>(null);
  const values = ratingHistory(player.history, discipline, months);
  if (!values.length)
    return (
      <p className="muted">
        Bu yo‘nalish uchun reyting tarixi hali kiritilmagan.
      </p>
    );
  const ratings = values.map((row) => row[discipline]!);
  const min = Math.floor((Math.min(...ratings) - 15) / 10) * 10;
  const max = Math.ceil((Math.max(...ratings) + 15) / 10) * 10;
  const monthIndex = (period: string) =>
    Number(period.slice(0, 4)) * 12 + Number(period.slice(5, 7));
  const firstMonth = monthIndex(values[0].period);
  const lastMonth = monthIndex(values.at(-1)!.period);
  const x = (period: string) =>
    30 +
    ((monthIndex(period) - firstMonth) / Math.max(1, lastMonth - firstMonth)) *
      740;
  const y = (rating: number) => 175 - ((rating - min) / (max - min)) * 140;
  const active = values.find((row) => row.period === hovered) || values.at(-1)!;
  const change = ratings.at(-1)! - ratings[0];
  return (
    <Paper component="section" className="panel rating-history-panel">
      <div className="rating-chart-heading">
        <h2>Reyting tarixi</h2>
        <div className="segmented-control" aria-label="Reyting tarixi davri">
          {[
            { value: 6, label: "6 oy" },
            { value: 12, label: "1 yil" },
            { value: 0, label: "Barchasi" },
          ].map((range) => (
            <ButtonBase
              key={range.value}
              type="button"
              aria-pressed={months === range.value}
              onClick={() => {
                setMonths(range.value);
                setHovered(null);
              }}
            >
              {range.label}
            </ButtonBase>
          ))}
        </div>
      </div>
      <div className="rating-chart-summary">
        <div>
          <strong>{active[discipline]}</strong>
          <span>{ratingPeriod(active.period)}</span>
        </div>
        <div>
          <span>Davr boshiga nisbatan</span>
          <b className={change > 0 ? "positive" : change < 0 ? "negative" : ""}>
            {change > 0 ? "+" : ""}
            {change}
          </b>
        </div>
        <div>
          <span>Davrdagi eng yuqori</span>
          <b>{Math.max(...ratings)}</b>
        </div>
      </div>
      <div className="rating-chart">
        <div className="rating-chart-plot">
          <div className="rating-axis">
            {[0, 1, 2].map((i) => (
              <span key={i} style={{ top: ((35 + i * 70) / 190) * 100 + "%" }}>
                {Math.round(max - (i * (max - min)) / 2)}
              </span>
            ))}
          </div>
          <svg
            viewBox="0 0 800 190"
            preserveAspectRatio="none"
            role="img"
            aria-label={`${player.name}: ${ratingPeriod(values[0].period)} — ${ratingPeriod(values.at(-1)!.period)}. ${ratings[0]} dan ${ratings.at(-1)} gacha.`}
            onPointerLeave={() => setHovered(null)}
          >
            <path
              d="M30 35H770M30 105H770M30 175H770"
              fill="none"
              stroke="var(--line)"
              strokeDasharray="4 5"
            />
            <polyline
              points={values
                .map((row) => `${x(row.period)},${y(row[discipline]!)}`)
                .join(" ")}
              fill="none"
              stroke="var(--green)"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
            />
            {values.map((row) => (
              <g
                key={row.period}
                onPointerEnter={() => setHovered(row.period)}
                onClick={() => setHovered(row.period)}
              >
                <circle
                  cx={x(row.period)}
                  cy={y(row[discipline]!)}
                  r={hovered === row.period ? 5 : 3.2}
                  fill="var(--green)"
                />
                <circle
                  cx={x(row.period)}
                  cy={y(row[discipline]!)}
                  r={12}
                  fill="transparent"
                >
                  <title>
                    {ratingPeriod(row.period)}: {row[discipline]}
                  </title>
                </circle>
              </g>
            ))}
          </svg>
        </div>
        <div className="rating-chart-dates">
          <span>{values[0].period.slice(0, 7)}</span>
          <span>{values.at(-1)!.period.slice(0, 7)}</span>
        </div>
      </div>
      <details className="rating-details">
        <summary>Oylik qiymatlar va FIDE manbalari</summary>
        <DataTable
          label={player.name + " oylik FIDE reytinglari"}
          panel={false}
        >
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Davr</TableCell>
                <TableCell>Klassik</TableCell>
                <TableCell>Rapid</TableCell>
                <TableCell>Blits</TableCell>
                <TableCell>Manba</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[...values].reverse().map((row) => (
                <TableRow key={row.period}>
                  <TableCell>{row.period.slice(0, 7)}</TableCell>
                  <TableCell>{ratingNumber(row.standard)}</TableCell>
                  <TableCell>{ratingNumber(row.rapid)}</TableCell>
                  <TableCell>{ratingNumber(row.blitz)}</TableCell>
                  <TableCell>
                    <a href={row.source_url} target="_blank" rel="noreferrer">
                      FIDE ↗
                    </a>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DataTable>
      </details>
    </Paper>
  );
}
