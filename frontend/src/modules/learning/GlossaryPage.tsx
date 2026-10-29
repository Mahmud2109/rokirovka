import { useState } from "react";
import { Button, InputAdornment, TextField } from "@mui/material";
import { Icon } from "../../shared/Icon";
import { searchText } from "../../shared/text";
import { useResource } from "../../shared/useResource";
import { PageIntro, Loading, ErrorMessage, Empty } from "../../shared/ui";

interface Term {
  term: string;
  english: string;
  russian: string;
  description: string;
}
export default function GlossaryPage() {
  const { data, loading, error } = useResource<Term[]>("/glossary/");
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState("all");
  const letters = [
    ...new Set(data?.map((term) => term.term.charAt(0).toLocaleUpperCase())),
  ].sort();
  const terms = data?.filter(
    (t) =>
      (letter === "all" || t.term.charAt(0).toLocaleUpperCase() === letter) &&
      searchText(
        `${t.term} ${t.english} ${t.russian} ${t.description}`,
      ).includes(searchText(query)),
  );
  return (
    <>
      <PageIntro
        eyebrow="SHAXMAT TILI"
        title="Shaxmat atamalari."
        description="O‘zbekcha tushuncha, inglizcha va ruscha nomlar."
      />
      <div className="glossary-toolbar">
        <TextField
          fullWidth
          label="Atamani qidiring"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Icon name="Search" size={18} />
                </InputAdornment>
              ),
            },
          }}
        />
        <span>{terms?.length || 0} ta atama</span>
      </div>
      <div
        className="glossary-letters"
        role="group"
        aria-label="Atamalar bosh harfi"
      >
        <Button
          variant={letter === "all" ? "contained" : "text"}
          onClick={() => setLetter("all")}
        >
          Barchasi
        </Button>
        {letters.map((value) => (
          <Button
            key={value}
            aria-pressed={value === letter}
            variant={value === letter ? "contained" : "text"}
            onClick={() => setLetter(value)}
          >
            {value}
          </Button>
        ))}
      </div>
      <ErrorMessage message={error} />
      {loading && <Loading />}
      <div className="terms-grid">
        {terms?.map((t) => (
          <article className="term-card" key={t.term}>
            <h3>{t.term}</h3>
            <span>
              {t.english} · {t.russian}
            </span>
            <p>{t.description}</p>
          </article>
        ))}
      </div>
      {terms?.length === 0 && (
        <Empty
          title="Atama topilmadi"
          text="Boshqa tildagi nomi bilan ham qidirib ko‘ring."
        />
      )}
    </>
  );
}
