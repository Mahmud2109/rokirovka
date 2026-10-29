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
        eyebrow="KUTUBXONA"
        title="Shaxmat kutubxonasi."
        description="O‘zbekcha qo‘llanmalar, shaxmat kitoblari va tashqi darslar."
        action={
          <span className="library-total">
            <Icon name="Layers" size={18} />
            {(data?.length || 0) + (guides.data?.length || 0)} material
          </span>
        }
      />
      {filter === "all" && !query && (
        <section className="library-start">
          <div>
            <h2>Boshlovchilar uchun</h2>
            <p>
              Qoidalarni endi o‘rganayotgan bo‘lsangiz, birinchi hafta
              qo‘llanmasidan boshlang.
            </p>
          </div>
          <Button
            component={Link}
            to="/guides/birinchi-hafta"
            variant="outlined"
          >
            7 kunlik reja
            <Icon name="ArrowRight" size={16} />
          </Button>
        </section>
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
                {resources.map((resource) => (
                  <article
                    className={"resource-card resource-" + resource.kind}
                    key={resource.slug}
                  >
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
                      {resource.study_note && (
                        <details className="resource-study-note">
                          <summary>
                            Doska bilan o‘qish
                            <Icon name="ChevronDown" size={13} />
                          </summary>
                          <p>{resource.study_note}</p>
                        </details>
                      )}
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
