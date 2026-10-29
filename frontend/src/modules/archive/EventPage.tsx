import { useParams, Link } from "react-router";
import { Button } from "@mui/material";
import { useResource } from "../../shared/useResource";
import {
  PageIntro,
  Loading,
  ErrorMessage,
  Pill,
  SectionTitle,
} from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import { dateLabel, MasterGameRow } from "./UzbekistanPage";
import type { Event } from "./types";
import { DataTable } from "../../shared/DataTable";

export default function EventPage() {
  const { slug } = useParams();
  const {
    data: event,
    loading,
    error,
    reload,
  } = useResource<Event>(`/uzbekistan/events/${slug}/`);
  if (loading) return <Loading />;
  if (error || !event)
    return (
      <ErrorMessage message={error || "Turnir topilmadi."} onRetry={reload} />
    );
  return (
    <>
      <Link to="/uzbekistan" className="back-link">
        <Icon name="ChevronLeft" size={16} />
        Mavsumlar arxivi
      </Link>
      <PageIntro
        eyebrow={event.kind.toUpperCase()}
        title={event.title}
        description={event.summary}
        action={
          <Button
            component="a"
            href={event.source_url}
            target="_blank"
            rel="noreferrer"
            variant="outlined"
          >
            Rasmiy manba
            <Icon name="ExternalLink" size={16} />
          </Button>
        }
      />
      <div className="event-facts">
        <span>
          <Icon name="Flag" />
          {event.location}
        </span>
        <span>
          <Icon name="Clock3" />
          {dateLabel(event.start_date)} — {dateLabel(event.end_date)}
        </span>
        <span>
          <Icon name="CheckCircle2" />
          Tekshirilgan: {dateLabel(event.checked_on)}
        </span>
      </div>
      <SectionTitle title="O‘zbekiston natijalari" />
      <DataTable label="O‘zbekiston musobaqa natijalari">
        <table className="results-table">
          <thead>
            <tr>
              <th>O‘rin</th>
              <th>Ishtirokchi / jamoa</th>
              <th>Yo‘nalish</th>
              <th>Natija</th>
              <th>Manba</th>
            </tr>
          </thead>
          <tbody>
            {event.results.map((result, i) => (
              <tr key={i}>
                <td>
                  <span className={`rank-badge rank-${result.rank}`}>
                    {result.rank || "—"}
                  </span>
                </td>
                <td>
                  {result.player_slug ? (
                    <Link to={`/uzbekistan/players/${result.player_slug}`}>
                      {result.name}
                    </Link>
                  ) : (
                    result.name
                  )}
                </td>
                <td>{result.category}</td>
                <td>
                  <Pill>{result.award || result.score || "—"}</Pill>
                </td>
                <td>
                  <a
                    href={result.source_url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${result.name} natijasining manbasi`}
                  >
                    <Icon name="ExternalLink" size={16} />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataTable>
      {!!event.games?.length && (
        <section className="home-section">
          <SectionTitle title="Turnir partiyalari" />
          <div className="panel">
            {event.games.map((game) => (
              <MasterGameRow key={game.slug} game={game} />
            ))}
          </div>
        </section>
      )}
      <div className="info-callout">
        <Icon name="Shield" />
        <p>
          Arxivda rasmiy manbada tasdiqlangan tanlangan natijalar keltirilgan.
          Individual va jamoaviy natijalar o‘z yo‘nalishi bilan belgilanadi.
        </p>
      </div>
    </>
  );
}
