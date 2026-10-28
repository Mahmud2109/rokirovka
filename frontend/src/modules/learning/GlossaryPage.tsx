import { useState } from "react";
import { TextField } from "@mui/material";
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
  const terms = data?.filter((t) =>
    `${t.term} ${t.english} ${t.russian} ${t.description}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <PageIntro
        eyebrow="SHAXMAT TILI"
        title="Tushuncha aniq bo‘lsa, yurish ham aniq."
        description="Shaxmat atamalarini o‘zbekcha tushuning, inglizcha va ruscha nomlari bilan bog‘lang."
      />
      <TextField
        fullWidth
        label="Atamani qidiring"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        sx={{ mb: 3 }}
      />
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
