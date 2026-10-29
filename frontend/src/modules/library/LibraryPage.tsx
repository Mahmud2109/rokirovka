import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Button, IconButton, Tooltip } from "@mui/material";
import { useResource } from "../../shared/useResource";
import { useSession } from "../../app/Session";
import {
  PageIntro,
  ErrorMessage,
  Loading,
  Pill,
  Empty,
  SectionTitle,
} from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import { post } from "../../shared/api";
import type { Resource } from "../../shared/types";
import type { GuideSummary } from "../guides/types";
import { GuideCard } from "../guides/GuideCard";
import { searchText } from "../../shared/text";
import { SearchField } from "../../shared/SearchField";
import { bookReading } from "../../shared/study";

const tabs = [
  { key: "all", title: "Barchasi", icon: "Grid2X2" },
  { key: "guide", title: "Qo‘llanmalar", icon: "Compass" },
  { key: "book", title: "Kitoblar", icon: "BookOpen" },
  { key: "video", title: "Videodarslar", icon: "Play" },
  { key: "course", title: "Interaktiv", icon: "Focus" },
  { key: "saved", title: "Saqlanganlar", icon: "Bookmark" },
];
export default function LibraryPage() {
  const { user, ensureUser } = useSession();
  const [revision, setRevision] = useState(0);
  const { data, loading, error, reload } = useResource<Resource[]>(
    "/resources/",
    `${user?.id || 0}:${revision}`,
  );
  const guides = useResource<GuideSummary[]>(
    "/guides/",
    `${user?.id || 0}:${revision}`,
  );
  const [params, setParams] = useSearchParams();
  const requestedTab = params.get("tab") || "all";
  const filter = tabs.some((tab) => tab.key === requestedTab)
    ? requestedTab
    : "all";
  const query = params.get("q") || "";
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState<string | null>(null);
  const match = (text: string) => searchText(text).includes(searchText(query));
  const matchResource = (resource: Resource) =>
    match(
      resource.title + " " + resource.author + " " + resource.topics.join(" "),
    );
  const matchGuide = (guide: GuideSummary) =>
    match(guide.title + " " + guide.summary + " " + guide.category);
  const resources = data?.filter(
    (resource) =>
      (filter === "all" ||
        (filter === "saved" && resource.saved) ||
        filter === resource.kind) &&
      matchResource(resource),
  );
  const readings = guides.data?.filter(
    (guide) =>
      (filter === "all" ||
        filter === "guide" ||
        (filter === "saved" && guide.saved)) &&
      matchGuide(guide),
  );
  const setFilter = (tab: string) => {
    const next = new URLSearchParams(params);
    if (tab === "all") next.delete("tab");
    else next.set("tab", tab);
    setParams(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const save = async (resource: Resource) => {
    setMessage("");
    setSaving(resource.slug);
    try {
      await ensureUser();
      await post("/bookmarks/", { kind: "resource", slug: resource.slug });
      setRevision((value) => value + 1);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setSaving(null);
    }
  };
  const total = (resources?.length || 0) + (readings?.length || 0);
  return (
    <>
      <PageIntro
        eyebrow="Bilim javoni"
        title="Shaxmat kutubxonasi."
        description="O‘zbekcha qo‘llanmalar, sinalgan kitoblar va foydali videodarslar."
        action={
          <span className="library-total">
            <Icon name="Layers" size={18} />
            {(data?.length || 0) + (guides.data?.length || 0)} material
          </span>
        }
      />
      {filter === "all" && !query && (
        <div className="library-feature">
          <div className="library-feature-copy">
            <span className="overline">Nimadan boshlashni bilmayapsizmi?</span>
            <h2>
              Avval odat.
              <br />
              Keyin mahorat.
            </h2>
            <p>
              Birinchi haftangiz uchun sodda reja. Har kuni bitta yangi g‘oya,
              bitta amaliy qadam.
            </p>
            <Button
              component={Link}
              to="/guides/birinchi-hafta"
              variant="contained"
            >
              7 kunlik rejani ochish
              <Icon name="ArrowRight" size={17} />
            </Button>
          </div>
          <div className="library-book-scene" aria-hidden="true">
            <div className="library-display-book back">
              <span>ILYA MAIZELIS</span>
              <strong>
                The Soviet
                <br />
                Chess Primer
              </strong>
              <i>♜</i>
              <small>POYDEVOR</small>
            </div>
            <div className="library-display-book front">
              <span>BOBBY FISCHER</span>
              <strong>
                Teaches
                <br />
                Chess
              </strong>
              <i>♞</i>
              <small>BIRINCHI MOTDAN BOSHLANG</small>
            </div>
          </div>
        </div>
      )}
      <div className="library-toolbar">
        <div className="filter-row library-tabs">
          {tabs.map((tab) => (
            <Button
              key={tab.key}
              variant={filter === tab.key ? "contained" : "text"}
              aria-pressed={filter === tab.key}
              onClick={() => setFilter(tab.key)}
            >
              <Icon name={tab.icon} size={15} />
              {tab.title}
              {!loading && !guides.loading && (
                <span className="filter-count">
                  {(data?.filter(
                    (item) =>
                      (tab.key === "all" ||
                        tab.key === item.kind ||
                        (tab.key === "saved" && item.saved)) &&
                      matchResource(item),
                  ).length || 0) +
                    (guides.data?.filter(
                      (item) =>
                        (tab.key === "all" ||
                          tab.key === "guide" ||
                          (tab.key === "saved" && item.saved)) &&
                        matchGuide(item),
                    ).length || 0)}
                </span>
              )}
            </Button>
          ))}
        </div>
        <SearchField
          label="Manba yoki muallif"
          value={query}
          onChange={(value) => {
            const next = new URLSearchParams(params);
            if (value) next.set("q", value);
            else next.delete("q");
            setParams(next, { replace: true });
          }}
        />
      </div>
      {query && !loading && !guides.loading && (
        <p className="catalog-result-count" role="status">
          {total} ta material topildi
        </p>
      )}
      <ErrorMessage
        message={error || guides.error || message}
        onRetry={
          error || guides.error
            ? () => {
                reload();
                guides.reload();
              }
            : undefined
        }
      />
      {loading || guides.loading ? (
        <Loading />
      ) : (
        <>
          {!!readings?.length && (
            <section className="library-section">
              <SectionTitle
                title={
                  filter === "saved"
                    ? "Saqlangan qo‘llanmalar"
                    : "O‘zbekcha qo‘llanmalar"
                }
                to={filter === "all" ? "/guides" : undefined}
                label="Barchasini o‘qish"
              />
              <div className="library-guides-grid">
                {(filter === "all" && !query
                  ? readings.slice(0, 3)
                  : readings
                ).map((guide) => (
                  <GuideCard
                    guide={guide}
                    key={guide.slug}
                    onSaved={() => setRevision((value) => value + 1)}
                  />
                ))}
              </div>
            </section>
          )}
          {!!resources?.length && (
            <section className="library-section">
              {(filter === "all" || filter === "saved") && (
                <SectionTitle
                  title={
                    filter === "saved"
                      ? "Shaxsiy javoningiz"
                      : "Adabiyot va tashqi manbalar"
                  }
                />
              )}
              <div className="resource-grid">
                {resources.map((resource, i) => (
                  <article
                    className={"resource-card resource-" + resource.kind}
                    key={resource.slug}
                  >
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noreferrer"
                      className="resource-cover"
                      style={
                        {
                          "--book-color": resource.color,
                        } as React.CSSProperties
                      }
                      aria-label={resource.title + " — rasmiy manba"}
                    >
                      <span>{resource.author.split(",")[0]}</span>
                      <strong>{resource.title}</strong>
                      <i aria-hidden="true">
                        {resource.kind === "video" ? (
                          <Icon name="Play" size={35} />
                        ) : resource.kind === "course" ? (
                          <Icon name="Focus" size={35} />
                        ) : (
                          ["♞", "♜", "♝", "♛"][i % 4]
                        )}
                      </i>
                      <small>
                        {resource.kind === "book"
                          ? "ROKIROVKA JAVONI"
                          : resource.kind === "video"
                            ? "VIDEO"
                            : "INTERAKTIV"}
                      </small>
                    </a>
                    <div className="resource-info">
                      <div className="resource-meta">
                        <Pill>{resource.level}</Pill>
                        <span>{resource.language}</span>
                        <Tooltip
                          title={
                            resource.saved ? "Saqlanganlardan olish" : "Saqlash"
                          }
                        >
                          <IconButton
                            aria-label={
                              resource.title +
                              (resource.saved ? " olib tashlash" : " saqlash")
                            }
                            disabled={saving === resource.slug}
                            onClick={() => save(resource)}
                          >
                            <Icon
                              name={resource.saved ? "Check" : "Bookmark"}
                              size={17}
                            />
                          </IconButton>
                        </Tooltip>
                      </div>
                      <h3>
                        <a href={resource.url} target="_blank" rel="noreferrer">
                          {resource.title}
                        </a>
                      </h3>
                      <span className="resource-author">{resource.author}</span>
                      <p>{resource.description}</p>
                      <div className="resource-bottom">
                        {resource.kind === "book" ? (
                          <Link to={bookReading(resource.topics)}>
                            Avval o‘zbekcha o‘qing
                            <Icon name="ArrowRight" size={14} />
                          </Link>
                        ) : (
                          <span>{resource.topics.slice(0, 2).join(" · ")}</span>
                        )}
                        <a href={resource.url} target="_blank" rel="noreferrer">
                          {resource.kind === "book"
                            ? "Rasmiy manba"
                            : resource.kind === "video"
                              ? "Ko‘rish"
                              : "Boshlash"}
                          <Icon name="ArrowUpRight" size={14} />
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
          {total === 0 && !error && !guides.error && (
            <Empty
              title={
                filter === "saved"
                  ? "Shaxsiy javoningiz hali bo‘sh"
                  : "Material topilmadi"
              }
              text={
                filter === "saved"
                  ? "Yoqtirgan kitob yoki qo‘llanma yonidagi belgini bosib saqlang."
                  : "Boshqa nom yoki muallif bilan qidiring."
              }
              onAction={() => setParams({})}
              action={
                filter === "saved" && !query
                  ? "Materiallarni ko‘rish"
                  : "Filtrlarni tozalash"
              }
            />
          )}
        </>
      )}
      <div className="library-source-note">
        <Icon name="CircleHelp" size={16} />
        <p>
          Kitoblar rasmiy manbalarda ochiladi. Muqovalar — Rokirovka uchun
          yaratilgan talqin. Qo‘llanmalar original o‘zbekcha matnlardir.
        </p>
      </div>
    </>
  );
}
