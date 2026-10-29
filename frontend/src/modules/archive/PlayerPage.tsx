import { useParams, Link } from "react-router";
import { useResource } from "../../shared/useResource";
import { Loading, ErrorMessage, SectionTitle, Pill } from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import { MasterGameRow, dateLabel } from "./UzbekistanPage";
import type { PlayerDetail } from "./types";

export default function PlayerPage() {
  const { slug } = useParams();
  const {
    data: player,
    loading,
    error,
  } = useResource<PlayerDetail>(`/uzbekistan/players/${slug}/`);
  if (loading) return <Loading />;
  if (error || !player)
    return <ErrorMessage message={error || "Shaxmatchi topilmadi."} />;
  const values = player.history.filter((r) => r.standard);
  const min =
    Math.floor((Math.min(...values.map((r) => r.standard!)) - 15) / 10) * 10;
  const max =
    Math.ceil((Math.max(...values.map((r) => r.standard!)) + 15) / 10) * 10;
  const points = values
    .map(
      (r, i) =>
        `${30 + (i / Math.max(1, values.length - 1)) * 740},${175 - ((r.standard! - min) / (max - min)) * 140}`,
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
        {[
          ["standard", "Standard", "Clock3"],
          ["rapid", "Rapid", "Zap"],
          ["blitz", "Blitz", "Flame"],
        ].map(([key, title, icon]) => (
          <div className="stat-card" key={key}>
            <span>
              <Icon name={icon} />
              {title}
            </span>
            <strong>
              {player.rating?.[key as "standard" | "rapid" | "blitz"] || "—"}
            </strong>
            <small>
              {player.rating
                ? `${player.rating.period.slice(0, 7)} · Rasmiy oylik reyting`
                : "Rasmiy ma’lumot kiritilmoqda"}
            </small>
          </div>
        ))}
      </div>
      {values.length > 0 && (
        <section className="panel rating-history-panel">
          <SectionTitle title="Reyting yo‘li" />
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
                aria-label={`${values[0].period} dan ${values.at(-1)?.period} gacha standard reyting tarixi`}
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
                    cy={175 - ((r.standard! - min) / (max - min)) * 140}
                    r={3.2}
                    fill="var(--green)"
                  >
                    <title>
                      {r.period}: {r.standard}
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
            <div className="table-scroll">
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
            </div>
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
