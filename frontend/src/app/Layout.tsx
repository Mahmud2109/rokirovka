import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  TextField,
  Tooltip,
  Alert,
} from "@mui/material";
import { Icon } from "../shared/Icon";
import { useSession } from "./Session";
import { AuthDialog } from "./AuthDialog";
import { useResource } from "../shared/useResource";
import { ErrorMessage } from "../shared/ui";

const navigation = [
  ["/learn", "O‘rganish", "GraduationCap"],
  ["/puzzles", "Mashqlar", "Target"],
  ["/play", "O‘ynash", "Swords"],
  ["/library", "Kutubxona", "BookOpen"],
  ["/uzbekistan", "O‘zbekiston", "Flag"],
];
export function Logo() {
  return (
    <Link to="/" className="brand" aria-label="Rokirovka bosh sahifa">
      <svg viewBox="0 0 40 44" aria-hidden="true">
        <path
          d="M6 3v12l6 6v14H6v6h28v-6h-6V21l6-6V3h-8v9h-4V3h-4v9h-4V3z"
          fill="currentColor"
        />
      </svg>
      <span>
        rokirovka<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}

export function Layout({
  dark,
  toggleTheme,
}: {
  dark: boolean;
  toggleTheme: () => void;
}) {
  const { user, error } = useSession();
  const [auth, setAuth] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const location = useLocation();
  useEffect(() => {
    setMenu(false);
    setSearch(false);
    window.scrollTo({ top: 0 });
    const titles: Record<string, string> = {
      "/": "Har yurishda o‘sish",
      "/learn": "O‘rganish yo‘l xaritasi",
      "/puzzles": "Shaxmat mashqlari",
      "/play": "Shaxmat o‘ynash",
      "/library": "Shaxmat kutubxonasi",
      "/uzbekistan": "O‘zbekiston shaxmati",
      "/games": "O‘quv o‘yinlari",
      "/dashboard": "Mening mashg‘ulotim",
      "/analysis": "Tahlil doskasi",
      "/tournaments": "Turnirlar",
      "/glossary": "Shaxmat atamalari",
    };
    const group = Object.keys(titles).find(
      (path) => path !== "/" && location.pathname.startsWith(path + "/"),
    );
    document.title = `${titles[location.pathname] || (group && titles[group]) || "Shaxmatni o‘rganing"} — Rokirovka`;
  }, [location.pathname]);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(q), 250);
    return () => clearTimeout(timer);
  }, [q]);
  const results = useResource<{ title: string; kind: string; url: string }[]>(
    search && debounced.trim().length >= 2
      ? `/search/?q=${encodeURIComponent(debounced)}`
      : null,
  );
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearch((x) => !x);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  return (
    <>
      <a className="skip-link" href="#main">
        Asosiy kontentga o‘tish
      </a>
      <header className="site-header">
        <div className="header-inner">
          <div className="mobile-only">
            <IconButton
              aria-label="Menyuni ochish"
              onClick={() => setMenu(true)}
            >
              <Icon name="Menu" />
            </IconButton>
          </div>
          <Logo />
          <nav className="desktop-nav" aria-label="Asosiy navigatsiya">
            {navigation.map(([to, label]) => (
              <NavLink key={to} to={to}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <Tooltip title="Qidiruv · Ctrl K">
              <IconButton aria-label="Qidirish" onClick={() => setSearch(true)}>
                <Icon name="Search" />
              </IconButton>
            </Tooltip>
            <Tooltip title={dark ? "Yorug‘ ko‘rinish" : "Qorong‘i ko‘rinish"}>
              <IconButton
                aria-label={dark ? "Yorug‘ ko‘rinish" : "Qorong‘i ko‘rinish"}
                onClick={toggleTheme}
              >
                <Icon name={dark ? "Sun" : "Moon"} />
              </IconButton>
            </Tooltip>
            {user ? (
              <Tooltip title={user.name}>
                <IconButton
                  component={Link}
                  to="/dashboard"
                  aria-label="Mening mashg‘ulotim"
                  className="avatar-button"
                >
                  <span>{user.name.charAt(0).toUpperCase()}</span>
                </IconButton>
              </Tooltip>
            ) : (
              <Button
                className="header-login"
                variant="contained"
                onClick={() => setAuth(true)}
              >
                Kirish <Icon name="ArrowUpRight" size={15} />
              </Button>
            )}
          </div>
        </div>
      </header>
      <Drawer open={menu} onClose={() => setMenu(false)}>
        <div className="mobile-menu">
          <div className="dialog-heading">
            <Logo />
            <IconButton
              aria-label="Menyuni yopish"
              onClick={() => setMenu(false)}
            >
              <Icon name="X" />
            </IconButton>
          </div>
          {navigation.map(([to, label, icon]) => (
            <NavLink key={to} to={to}>
              <Icon name={icon} />
              {label}
              <Icon name="ChevronRight" size={16} />
            </NavLink>
          ))}
          <NavLink to="/games">
            <Icon name="Grid2X2" />
            O‘yinlar
          </NavLink>
          <NavLink to="/dashboard">
            <Icon name="BarChart3" />
            Mening mashg‘ulotim
          </NavLink>
          <NavLink to="/glossary">
            <Icon name="BookOpen" />
            Atamalar
          </NavLink>
        </div>
      </Drawer>
      <main id="main" className="main-container">
        {error && (
          <Alert severity="error">Serverga ulanib bo‘lmadi: {error}</Alert>
        )}
        <Outlet />
      </main>
      <footer className="site-footer">
        <div>
          <Logo />
          <p>
            Shaxmatni tushunib o‘rganing.
            <br />
            Har yurishda bir qadam oldinga.
          </p>
        </div>
        <div>
          <span className="overline">O‘RGANISHNI DAVOM ETTIRING</span>
          <div className="footer-links">
            <Link to="/learn">Yo‘l xaritasi</Link>
            <Link to="/glossary">Atamalar</Link>
            <Link to="/games">O‘yinlar</Link>
            <Link to="/dashboard">Mening mashg‘ulotim</Link>
          </div>
        </div>
        <div className="footer-note">
          <span className="live-dot" />
          O‘zbek tilida, shaxmat uchun.
          <small>© {new Date().getFullYear()} Rokirovka</small>
        </div>
      </footer>
      <AuthDialog open={auth} onClose={() => setAuth(false)} />
      <Dialog
        open={search}
        onClose={() => setSearch(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Bilimni toping</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            placeholder="Dars, kitob yoki shaxmatchi…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            inputProps={{ "aria-label": "Qidiruv" }}
          />
          <div className="search-results">
            {results.data?.map((r) => (
              <Link key={r.url + r.title} to={r.url}>
                <span>
                  <small>{r.kind}</small>
                  {r.title}
                </span>
                <Icon name="ArrowUpRight" />
              </Link>
            ))}
            {debounced.length >= 2 && results.data?.length === 0 && (
              <p className="muted">
                Natija topilmadi. Boshqa so‘z bilan qidiring.
              </p>
            )}
            <ErrorMessage message={results.error} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
