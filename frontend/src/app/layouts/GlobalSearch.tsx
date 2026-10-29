import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  Dialog,
  DialogContent,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import { Icon } from "../../shared/Icon";
import { ErrorMessage } from "../../shared/ui";
import { useResource } from "../../shared/useResource";
import { exploreNavigation, primaryNavigation } from "../navigation";

export function GlobalSearch({
  open,
  close,
}: {
  open: boolean;
  close: () => void;
}) {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(q.trim()), 220);
    return () => clearTimeout(timer);
  }, [q]);
  const results = useResource<{ title: string; kind: string; url: string }[]>(
    open && debounced.length >= 2
      ? "/search/?q=" + encodeURIComponent(debounced)
      : null,
  );
  const icons: Record<string, string> = {
    Dars: "GraduationCap",
    "Qo‘llanma": "Compass",
    Kutubxona: "BookOpen",
    Shaxmatchi: "UserRound",
    Turnir: "Trophy",
  };
  return (
    <Dialog
      open={open}
      onClose={close}
      fullWidth
      maxWidth="sm"
      aria-labelledby="search-title"
      className="global-search-dialog"
    >
      <div className="search-dialog-heading">
        <h2 id="search-title">Nimani o‘rganamiz?</h2>
        <IconButton onClick={close} aria-label="Qidiruvni yopish">
          <Icon name="X" size={19} />
        </IconButton>
      </div>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          placeholder="Dars, kitob, shaxmatchi…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          inputProps={{ "aria-label": "Qidiruv" }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Icon name="Search" size={20} />
                </InputAdornment>
              ),
            },
          }}
        />
        <div className="search-results">
          {debounced.length < 2 ? (
            <>
              <span className="nav-section-label">Tezkor o‘tish</span>
              {[
                ...primaryNavigation.slice(0, 3),
                ...exploreNavigation.slice(0, 3),
              ].map((item) => (
                <Link key={item.to} to={item.to} onClick={close}>
                  <span className="search-result-icon">
                    <Icon name={item.icon} size={19} />
                  </span>
                  <span>{item.label}</span>
                  <Icon name="ArrowUpRight" size={16} />
                </Link>
              ))}
            </>
          ) : results.loading ? (
            <p className="search-status" role="status">
              Qidirilmoqda…
            </p>
          ) : results.data?.length ? (
            results.data.map((r) => (
              <Link key={r.url + r.title} to={r.url} onClick={close}>
                <span className="search-result-icon">
                  <Icon name={icons[r.kind] || "Search"} size={19} />
                </span>
                <span>
                  <small>{r.kind}</small>
                  {r.title}
                </span>
                <Icon name="ArrowUpRight" size={16} />
              </Link>
            ))
          ) : (
            <div className="search-empty">
              <Icon name="Search" size={28} />
              <strong>Natija topilmadi</strong>
              <p>Boshqa nom yoki atama bilan qidiring.</p>
            </div>
          )}
          <ErrorMessage message={results.error} />
        </div>
        <div className="search-dialog-foot">
          <span>
            <kbd>Tab</kbd> tanlash
          </span>
          <span>
            <kbd>Esc</kbd> yopish
          </span>
          <span>Rokirovka bo‘ylab qidirish</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
