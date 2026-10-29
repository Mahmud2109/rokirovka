import { useEffect, useState } from "react";
import { Link } from "react-router";
import { IconButton, Tooltip } from "@mui/material";
import { Icon } from "../../shared/Icon";
import { post } from "../../shared/api";
import { useSession } from "../../app/Session";
import type { GuideSummary } from "./types";

export function GuideCard({
  guide,
  featured = false,
  onSaved,
}: {
  guide: GuideSummary;
  featured?: boolean;
  onSaved?: () => void;
}) {
  const { user, ensureUser } = useSession();
  const [saved, setSaved] = useState(guide.saved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => setSaved(guide.saved && !!user), [guide.saved, user?.id]);
  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await ensureUser();
      const result = await post<{ saved: boolean }>("/bookmarks/", {
        kind: "guide",
        slug: guide.slug,
      });
      setSaved(result.saved);
      onSaved?.();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <article
      className={"guide-card" + (featured ? " guide-featured" : "")}
      style={{ "--guide-color": guide.color } as React.CSSProperties}
    >
      <Link to={"/guides/" + guide.slug} className="guide-card-main">
        <div className="guide-card-art">
          <Icon name={guide.icon} size={featured ? 48 : 30} />
          <span className="guide-art-pattern" />
          <Icon name="ArrowUpRight" size={18} />
        </div>
        <div className="guide-card-copy">
          <span className="guide-category">{guide.category}</span>
          <h3>{guide.title}</h3>
          <p>{guide.summary}</p>
        </div>
      </Link>
      <div className="guide-card-footer">
        <span>
          <Icon name="Clock3" size={14} />
          {guide.minutes} daqiqa
        </span>
        <Tooltip title={saved ? "Saqlanganlardan olish" : "Saqlash"}>
          <IconButton
            aria-label={guide.title + (saved ? " olib tashlash" : " saqlash")}
            aria-pressed={saved}
            disabled={busy}
            onClick={save}
          >
            <Icon name={saved ? "Check" : "Bookmark"} size={17} />
          </IconButton>
        </Tooltip>
      </div>
      {error && (
        <p className="card-error" role="alert">
          {error}
        </p>
      )}
    </article>
  );
}
