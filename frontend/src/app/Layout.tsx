import { useEffect, useLayoutEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { Alert } from "@mui/material";
import { Brand } from "../shared/Brand";
import { Icon } from "../shared/Icon";
import { useSession } from "./Session";
import { SiteHeader } from "./layouts/SiteHeader";
import { GlobalSearch } from "./layouts/GlobalSearch";
import { RouteErrorBoundary } from "./RouteErrorBoundary";
import { exploreNavigation, pageTitles, primaryNavigation } from "./navigation";

export function Layout() {
  const { error } = useSession();
  const [search, setSearch] = useState(false);
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const workspace =
    params.get("run") ||
    params.get("attempt") ||
    params.get("master") ||
    params.get("game") ||
    params.get("fen") ||
    "";
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const frame = requestAnimationFrame(() => {
      document.getElementById("main")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, workspace]);
  useLayoutEffect(() => {
    const group = Object.keys(pageTitles).find(
      (path) => path !== "/" && location.pathname.startsWith(path + "/"),
    );
    document.title =
      (pageTitles[location.pathname] ||
        (group && pageTitles[group]) ||
        "Sahifa topilmadi") + " — Rokirovka";
  }, [location.pathname]);
  useEffect(() => setSearch(false), [location.pathname]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch((value) => !value);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const focused =
    /^\/(play\/|analysis|puzzles\/race\/)/.test(location.pathname) ||
    location.search.includes("run=") ||
    location.search.includes("attempt=");
  return (
    <>
      <a className="skip-link" href="#main">
        Asosiy kontentga o‘tish
      </a>
      <SiteHeader onSearch={() => setSearch(true)} />
      <main
        id="main"
        tabIndex={-1}
        className={
          "main-container" +
          (location.pathname === "/" ? " home-main" : "") +
          (focused ? " workspace-main" : "")
        }
      >
        {error && <Alert severity="error">Ulanishni tekshiring. {error}</Alert>}
        <RouteErrorBoundary key={location.pathname}>
          <Outlet />
        </RouteErrorBoundary>
      </main>
      {!focused && (
        <footer className="site-footer">
          <div className="footer-top">
            <div className="footer-brand">
              <Brand />
              <p>O‘zbekcha shaxmat darslari va mashqlar.</p>
            </div>
            <div className="footer-column">
              <h3>O‘rganish</h3>
              {primaryNavigation
                .filter(
                  (item) => !["/uzbekistan", "/ratings"].includes(item.to),
                )
                .map((item) => (
                  <Link to={item.to} key={item.to}>
                    {item.label}
                    <Icon name="ArrowUpRight" size={13} />
                  </Link>
                ))}
            </div>
            <div className="footer-column">
              <h3>Kashf etish</h3>
              {exploreNavigation
                .filter((item) => !["/analysis", "/ratings"].includes(item.to))
                .map((item) => (
                  <Link to={item.to} key={item.to}>
                    {item.label}
                    <Icon name="ArrowUpRight" size={13} />
                  </Link>
                ))}
            </div>
            <div className="footer-column">
              <h3>Profil va shaxmat</h3>
              <Link to="/ratings">
                Jahon reytingi <Icon name="ArrowUpRight" size={13} />
              </Link>
              <Link to="/dashboard">
                Mening mashg‘ulotim
                <Icon name="ArrowUpRight" size={13} />
              </Link>
              <Link to="/uzbekistan">
                O‘zbekiston shaxmati
                <Icon name="ArrowUpRight" size={13} />
              </Link>
              <Link to="/library?tab=saved">
                Saqlanganlar
                <Icon name="ArrowUpRight" size={13} />
              </Link>
              <Link to="/analysis">
                Tahlil doskasi
                <Icon name="ArrowUpRight" size={13} />
              </Link>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Rokirovka</span>
            <span>Ta’lim · Amaliyot · O‘zbekiston shaxmati</span>
            <a href="#main">
              Yuqoriga
              <Icon name="ArrowUpRight" size={14} />
            </a>
          </div>
        </footer>
      )}
      <GlobalSearch open={search} close={() => setSearch(false)} />
    </>
  );
}
