import { useState } from "react";
import { Alert, Button, IconButton, TextField, Tooltip } from "@mui/material";
import { useResource } from "../../shared/useResource";
import { useSession } from "../../app/Session";
import { PageIntro, ErrorMessage, Loading, Pill, Empty } from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import { post } from "../../shared/api";
import type { Resource } from "../../shared/types";

export default function LibraryPage() {
  const [refresh, setRefresh] = useState(0);
  const { data, loading, error } = useResource<Resource[]>(
    "/resources/",
    refresh,
  );
  const { ensureUser } = useSession();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const resources = data?.filter(
    (r) =>
      (filter !== "saved" || r.saved) &&
      (filter !== "book" || r.kind === "book") &&
      (filter !== "video" || r.kind === "video") &&
      `${r.title} ${r.author} ${r.topics.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const save = async (r: Resource) => {
    try {
      await ensureUser();
      await post("/bookmarks/", { kind: "resource", slug: r.slug });
      setRefresh((n) => n + 1);
    } catch (e) {
      setMessage((e as Error).message);
    }
  };
  return (
    <>
      <PageIntro
        eyebrow="BILIM JAVONI"
        title="Yaxshi manba. Yangi qarash."
        description="Qayerdan boshlash, nimani o‘qish va ko‘rishni bilish ham mahorat. Adabiyot va videodarslarni maqsadingizga qarab tanlang."
      />
      <div className="catalog-toolbar">
        <div className="filter-row">
          <Button
            variant={filter === "all" ? "contained" : "text"}
            onClick={() => setFilter("all")}
          >
            Barchasi
          </Button>
          <Button
            variant={filter === "book" ? "contained" : "text"}
            onClick={() => setFilter("book")}
          >
            Kitoblar
          </Button>
          <Button
            variant={filter === "video" ? "contained" : "text"}
            onClick={() => setFilter("video")}
          >
            Videodarslar
          </Button>
          <Button
            variant={filter === "saved" ? "contained" : "text"}
            onClick={() => setFilter("saved")}
            startIcon={<Icon name="Bookmark" size={16} />}
          >
            Saqlanganlar
          </Button>
        </div>
        <TextField
          size="small"
          label="Manba yoki muallif"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <ErrorMessage message={error || message} />
      {loading && <Loading />}
      <div className="book-grid">
        {resources?.map((r, i) => (
          <article className="book-card" key={r.slug}>
            <a
              className={`book-cover cover-${i % 3}`}
              style={{ "--book-color": r.color } as React.CSSProperties}
              href={r.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${r.title} — rasmiy manba`}
            >
              <span className="book-author">{r.author}</span>
              <strong>{r.title}</strong>
              <div className="book-cover-art" aria-hidden="true">
                <span>
                  {r.kind === "video" ? "▷" : ["♞", "♜", "♝", "♛"][i % 4]}
                </span>
                <i />
              </div>
              <span className="book-cover-footer">
                {r.kind === "video" ? "VIDEO LIBRARY" : "CHESS LIBRARY"}
                <span>{String(i + 1).padStart(2, "0")}</span>
              </span>
            </a>
            <div className="book-info">
              <div className="book-tags">
                <Pill>{r.level}</Pill>
                <span>{r.language}</span>
                <Tooltip
                  title={
                    r.saved
                      ? "Saqlanganlardan olib tashlash"
                      : "Kitobni saqlash"
                  }
                >
                  <IconButton
                    aria-label={`${r.title} ${r.saved ? "olib tashlash" : "saqlash"}`}
                    onClick={() => save(r)}
                  >
                    <Icon name={r.saved ? "Check" : "Bookmark"} size={18} />
                  </IconButton>
                </Tooltip>
              </div>
              <h3>{r.title}</h3>
              <span className="muted">{r.author}</span>
              <p>{r.description}</p>
              <div className="book-bottom">
                <span>{r.topics.join(" · ")}</span>
                <a href={r.url} target="_blank" rel="noreferrer">
                  Rasmiy manba
                  <Icon name="ArrowUpRight" size={15} />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
      {resources?.length === 0 && (
        <Empty
          title="Hozircha manba topilmadi"
          text={
            filter === "saved"
              ? "Kitob yonidagi belgi orqali uni shaxsiy javoningizga saqlang."
              : "Boshqa nom yoki muallif bilan qidiring."
          }
        />
      )}
      <Alert severity="info" sx={{ mt: 4 }}>
        Kitoblar uchun rasmiy nashriyot sahifalari va qonuniy namunalar
        berilgan. Muqovalar Rokirovka kutubxonasi uchun yaratilgan vizual
        talqindir.
      </Alert>
    </>
  );
}
