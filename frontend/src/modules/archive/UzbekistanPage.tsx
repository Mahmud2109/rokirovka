import { Link, useSearchParams } from "react-router";
import { Button } from "@mui/material";
import { SearchField } from "../../shared/SearchField";
import { searchText } from "../../shared/text";
import { useResource } from "../../shared/useResource";
import {
  PageIntro,
  Loading,
  ErrorMessage,
  SectionTitle,
  Pill,
  Empty,
} from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import type { Archive, MasterGame, Player } from "./types";

const months = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];
export function dateLabel(value: string) {
  const date = new Date(value + "T12:00:00Z");
  return `${date.getUTCDate()}-${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}
export function PlayerCard({ player }: { player: Player }) {
  return (
    <Link to={`/uzbekistan/players/${player.slug}`} className="player-card">
      <div
        className="player-portrait"
        style={{ "--player-color": player.color } as React.CSSProperties}
      >
        <span className="player-title">{player.title}</span>
        <span className="portrait-letter">
          {player.name
            .split(" ")
            .map((n) => n[0])
            .join("")}
        </span>
        <div className="portrait-grid" />
        <span className="portrait-piece">♞</span>
        <Icon name="ArrowUpRight" size={19} />
      </div>
      <div className="player-card-info">
        <h3>{player.name}</h3>
        <span>O‘zbekiston · {player.born}</span>
        <div>
          <strong>{player.rating?.standard || "—"}</strong>
          <small>
            FIDE standard
            {player.rating && ` · ${player.rating.period.slice(0, 7)}`}
          </small>
        </div>
      </div>
    </Link>
  );
}
export function MasterGameRow({ game }: { game: MasterGame }) {
  return (
    <Link className="master-game-row" to={`/analysis?master=${game.slug}`}>
      <span className="master-game-piece">♔</span>
      <div>
        <strong>
          {game.white} — {game.black}
        </strong>
        <small>
          {game.event_title} · {dateLabel(game.date)}
        </small>
      </div>
      <Pill>{game.result}</Pill>
      <Icon name="Play" size={17} />
    </Link>
  );
}

export default function UzbekistanPage() {
  const { data, loading, error, reload } = useResource<Archive>("/uzbekistan/");
  const [params, setParams] = useSearchParams();
  const requested = params.get("season") || "all";
  const year = data?.seasons.some((season) => season.slug === requested)
    ? requested
    : "all";
  const query = params.get("q") || "";
  const players = data?.players.filter((player) =>
    searchText(player.name).includes(searchText(query)),
  );
  const setYear = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === "all") next.delete("season");
    else next.set("season", value);
    setParams(next);
  };
  return (
    <>
      <PageIntro
        eyebrow="BIZNING SHAXMAT"
        title="O‘zbekiston shaxmati."
        description="Shaxmatchilar, FIDE reytinglari va tanlangan musobaqalar natijalari."
      />
      <ErrorMessage message={error} onRetry={reload} />
      {loading && <Loading />}
      <div className="archive-players-heading">
        <SectionTitle
          eyebrow="O‘ZBEKISTON VAKILLARI"
          title="O‘zimizning shaxmatchilar"
        />
        <SearchField
          label="Shaxmatchini topish"
          value={query}
          onChange={(value) => {
            const next = new URLSearchParams(params);
            if (value) next.set("q", value);
            else next.delete("q");
            setParams(next, { replace: true });
          }}
        />
      </div>
      <div className="players-grid">
        {players?.map((player) => (
          <PlayerCard key={player.slug} player={player} />
        ))}
      </div>
      {players?.length === 0 && (
        <Empty
          title="Shaxmatchi topilmadi"
          text="Ism yoki familiyaning bir qismini yozib ko‘ring."
          onAction={() => {
            const next = new URLSearchParams(params);
            next.delete("q");
            setParams(next);
          }}
          action="Qidiruvni tozalash"
        />
      )}
      <section className="home-section">
        <SectionTitle eyebrow="TURNIRLAR TAQVIMI" title="Mavsumlar arxivi." />
        <div className="filter-row">
          <Button
            variant={year === "all" ? "contained" : "text"}
            aria-pressed={year === "all"}
            onClick={() => setYear("all")}
          >
            Barcha yillar
          </Button>
          {data?.seasons.map((s) => (
            <Button
              variant={year === s.slug ? "contained" : "text"}
              aria-pressed={year === s.slug}
              key={s.slug}
              onClick={() => setYear(s.slug)}
            >
              {s.year}
            </Button>
          ))}
        </div>
        {data?.seasons
          .filter((s) => year === "all" || year === s.slug)
          .map((season) => (
            <div className="archive-season" key={season.slug}>
              <div className="season-year">
                <strong>{season.year}</strong>
                <span>MAVSUMI</span>
              </div>
              <div className="event-list">
                {season.events.map((event) => (
                  <Link
                    className="event-card"
                    to={`/uzbekistan/events/${event.slug}`}
                    key={event.slug}
                  >
                    <div className="event-date">
                      <strong>
                        {months[
                          new Date(
                            event.start_date + "T12:00:00Z",
                          ).getUTCMonth()
                        ].slice(0, 3)}
                      </strong>
                      <span>
                        {event.start_date.slice(5, 7) ===
                        event.end_date.slice(5, 7)
                          ? event.start_date.slice(8) +
                            " — " +
                            event.end_date.slice(8)
                          : event.start_date.slice(8) +
                            " " +
                            months[
                              Number(event.start_date.slice(5, 7)) - 1
                            ].slice(0, 3) +
                            " — " +
                            event.end_date.slice(8) +
                            " " +
                            months[
                              Number(event.end_date.slice(5, 7)) - 1
                            ].slice(0, 3)}
                      </span>
                    </div>
                    <div className="event-copy">
                      <div>
                        <Pill>{event.kind}</Pill>
                        <span className="verified-label">
                          <Icon name="CheckCircle2" size={13} />
                          Manba tekshirilgan
                        </span>
                      </div>
                      <h3>{event.title}</h3>
                      <p>{event.summary}</p>
                      <span className="event-location">
                        <Icon name="Flag" size={13} />
                        {event.location}
                      </span>
                    </div>
                    <Icon name="ArrowUpRight" size={19} />
                  </Link>
                ))}
              </div>
            </div>
          ))}
      </section>
      {data?.games.length !== 0 && (
        <section className="home-section">
          <SectionTitle
            eyebrow="DOSKADA QAYTA KO‘RING"
            title="Partiyalarni qayta ko‘ring."
          />
          <div className="panel">
            {data?.games.map((game) => (
              <MasterGameRow key={game.slug} game={game} />
            ))}
          </div>
        </section>
      )}
      <div className="info-callout">
        <Icon name="Shield" />
        <p>
          Bu tanlangan musobaqalar arxivi. Reytinglar FIDE’ning ko‘rsatilgan
          oylik ro‘yxatiga tegishli; joriy turnirning taxminiy reytingi bilan
          aralashtirilmaydi.
        </p>
        <a
          href="https://ratings.fide.com/download_lists.phtml"
          target="_blank"
          rel="noreferrer"
        >
          FIDE ro‘yxatlari
          <Icon name="ExternalLink" size={14} />
        </a>
      </div>
    </>
  );
}
