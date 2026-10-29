import { useState } from "react";
import { useParams, Link } from "react-router";
import { useResource } from "../../shared/useResource";
import { Loading, ErrorMessage, SectionTitle, Pill } from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import { MasterGameRow, dateLabel } from "./UzbekistanPage";
import type { PlayerDetail } from "./types";
import { DataTable } from "../../shared/DataTable";
import { usePageTitle } from "../../shared/usePageTitle";

type Discipline = "standard" | "rapid" | "blitz";
const disciplines: { key: Discipline; title: string; icon: string }[] = [
  { key: "standard", title: "Klassik", icon: "Clock3" },
  { key: "rapid", title: "Rapid", icon: "Zap" },
  { key: "blitz", title: "Blits", icon: "Flame" },
];

export default function PlayerPage() {
  const { slug } = useParams();
  const [discipline, setDiscipline] = useState<Discipline>("standard");
  const {
    data: player,
    loading,
    error,
    reload,
  } = useResource<PlayerDetail>(`/uzbekistan/players/${slug}/`);
  usePageTitle(player?.name);
  if (loading) return <Loading />;
  if (error || !player)
    return (
      <ErrorMessage
        message={error || "Shaxmatchi topilmadi."}
        onRetry={reload}
      />
    );
  const values = player.history.filter((r) => r[discipline] !== null);
  const min =
    Math.floor((Math.min(...values.map((r) => r[discipline]!)) - 15) / 10) * 10;
  const max =
    Math.ceil((Math.max(...values.map((r) => r[discipline]!)) + 15) / 10) * 10;
  const points = values
    .map(
      (r, i) =>
        `${30 + (i / Math.max(1, values.length - 1)) * 740},${175 - ((r[discipline]! - min) / (max - min)) * 140}`,
    )
    .join(" ");
  return (
    <>
      <Link to="/uzbekistan" className="back-link">
        <Icon name="ChevronLeft" size={16} />
        O‘zbekiston shaxmati
      </Link>
      <section className="player-profile-hero">
        <div
          className="profile-portrait player-portrait"
          style={{ "--player-color": player.color } as React.CSSProperties}
        >
          <span className="portrait-letter">
            {player.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </span>
          <div className="portrait-grid" />
          <span className="portrait-piece">♞</span>
        </div>
        <div>
          <Pill>{player.title} · O‘zbekiston</Pill>
          <h1>{player.name}</h1>
          <p>{player.bio}</p>
          <a
            href={player.fide_url}
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            FIDE profili · {player.fide_id}
            <Icon name="ExternalLink" size={14} />
          </a>
        </div>
      </section>
      <div className="rating-cards">
        {disciplines.map(({ key, title, icon }) => (
          <button
            className="stat-card rating-choice"
            key={key}
            type="button"
            aria-pressed={discipline === key}
            aria-label={title + " reyting tarixini ko‘rish"}
            onClick={() => setDiscipline(key)}
            disabled={!player.history.some((row) => row[key] !== null)}
          >
            <span>
              <Icon name={icon} />
              {title}
            </span>
            <strong>{player.rating?.[key] || "—"}</strong>
            <small>
              {player.rating
                ? `${player.rating.period.slice(0, 7)} · Rasmiy oylik reyting`
                : "Rasmiy ma’lumot kiritilmoqda"}
            </small>
          </button>
        ))}
      </div>
      {values.length > 0 && (
        <section className="panel rating-history-panel">
          <div className="rating-chart-heading">
            <SectionTitle title="Reyting yo‘li" />
            <Pill>
              {disciplines.find((item) => item.key === discipline)?.title}
            </Pill>
          </div>
          <div className="rating-chart">
            <div className="rating-chart-plot">
              <div className="rating-axis">
                {[0, 1, 2].map((index) => (
                  <span
                    key={index}
                    style={{ top: ((35 + index * 70) / 190) * 100 + "%" }}
                  >
                    {Math.round(max - (index * (max - min)) / 2)}
                  </span>
                ))}
              </div>
              <svg
                viewBox="0 0 800 190"
                preserveAspectRatio="none"
                role="img"
                aria-label={`${values[0].period} dan ${values.at(-1)?.period} gacha ${discipline} reyting tarixi`}
              >
                <path
                  d="M30 35H770M30 105H770M30 175H770"
                  fill="none"
                  stroke="var(--line)"
                  strokeDasharray="4 5"
                />
                <polyline
                  points={points}
                  fill="none"
                  stroke="var(--green)"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                  strokeLinejoin="round"
                />
                {values.map((r, i) => (
                  <circle
                    key={r.period}
                    cx={30 + (i / Math.max(1, values.length - 1)) * 740}
                    cy={175 - ((r[discipline]! - min) / (max - min)) * 140}
                    r={3.2}
                    fill="var(--green)"
                  >
                    <title>
                      {r.period}: {r[discipline]}
                    </title>
                  </circle>
                ))}
              </svg>
            </div>
            <div className="rating-chart-dates">
              <span>{values[0].period.slice(0, 7)}</span>
              <span>{values.at(-1)?.period.slice(0, 7)}</span>
            </div>
          </div>
          <details className="rating-details">
            <summary>Oylik qiymatlarni jadvalda ko‘rish</summary>
            <DataTable
              label={player.name + " oylik FIDE reytinglari"}
              panel={false}
            >
              <table>
                <thead>
                  <tr>
                    <th>Davr</th>
                    <th>Standard</th>
                    <th>Rapid</th>
                    <th>Blitz</th>
                    <th>Manba</th>
                  </tr>
                </thead>
                <tbody>
                  {player.history
                    .slice()
                    .reverse()
                    .map((r) => (
                      <tr key={r.period}>
                        <td>{r.period.slice(0, 7)}</td>
                        <td>{r.standard || "—"}</td>
                        <td>{r.rapid || "—"}</td>
                        <td>{r.blitz || "—"}</td>
                        <td>
                          <a
                            href={r.source_url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            FIDE ↗
                          </a>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </DataTable>
          </details>
        </section>
      )}
      <section className="home-section">
        <SectionTitle title="Turnir natijalari" />
        {player.results.length ? (
          <div className="panel">
            {player.results.map((r) => (
              <Link
                className="simple-row"
                key={r.event_slug}
                to={`/uzbekistan/events/${r.event_slug}`}
              >
                <Icon name="Trophy" />
                <span>
                  {r.event}
                  <small>
                    {dateLabel(r.date)} · {r.category}
                  </small>
                </span>
                <Pill>{r.award || `${r.rank}-o‘rin`}</Pill>
                <Icon name="ArrowUpRight" size={16} />
              </Link>
            ))}
          </div>
        ) : (
          <p className="muted">
            Ushbu profil uchun tanlangan individual natijalar hali arxivga
            kiritilmagan. Barcha rasmiy turnirlarni FIDE profilida ko‘rish
            mumkin.
          </p>
        )}
      </section>
      {player.games.length > 0 && (
        <section className="home-section">
          <SectionTitle title="Partiyalarni qayta ko‘ring" />
          <div className="panel">
            {player.games.map((g) => (
              <MasterGameRow key={g.slug} game={g} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
