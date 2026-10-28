import { lazy, Suspense, useMemo, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { createTheme, ThemeProvider, CssBaseline } from "@mui/material";
import { SessionProvider } from "./Session";
import { Layout } from "./Layout";
import { Empty, Loading } from "../shared/ui";

const Home = lazy(() => import("../modules/home/HomePage"));
const Learn = lazy(() => import("../modules/learning/LearnPage"));
const Lesson = lazy(() => import("../modules/learning/LessonPage"));
const Puzzles = lazy(() => import("../modules/training/PuzzlesPage"));
const Race = lazy(() => import("../modules/training/RacePage"));
const Library = lazy(() => import("../modules/library/LibraryPage"));
const Dashboard = lazy(() => import("../modules/dashboard/DashboardPage"));
const Glossary = lazy(() => import("../modules/learning/GlossaryPage"));
const Games = lazy(() => import("../modules/games/GamesPage"));
const Play = lazy(() => import("../modules/play/PlayPage"));
const Tournaments = lazy(() => import("../modules/play/TournamentsPage"));
const Game = lazy(() => import("../modules/play/GamePage"));
const Analysis = lazy(() => import("../modules/play/AnalysisPage"));
const Uzbekistan = lazy(() => import("../modules/archive/UzbekistanPage"));
const Player = lazy(() => import("../modules/archive/PlayerPage"));
const Event = lazy(() => import("../modules/archive/EventPage"));

function MissingPage() {
  return (
    <Empty
      title="Bu sahifa topilmadi"
      text="Yo‘l xaritasidan yoki bosh sahifadan davom eting."
      to="/"
      action="Bosh sahifaga qaytish"
    />
  );
}

export default function App() {
  const [dark, setDark] = useState(
    () => localStorage.getItem("rokirovka-theme") === "dark",
  );
  const toggleTheme = () =>
    setDark((value) => {
      localStorage.setItem("rokirovka-theme", value ? "light" : "dark");
      return !value;
    });
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: dark ? "dark" : "light",
          primary: {
            main: dark ? "#b9de8c" : "#254d35",
            contrastText: dark ? "#17291f" : "#fff",
          },
          background: {
            default: dark ? "#111713" : "#fafbf8",
            paper: dark ? "#1b241e" : "#fff",
          },
          text: {
            primary: dark ? "#edf2e8" : "#202c24",
            secondary: dark ? "#a2b0a3" : "#748076",
          },
          divider: dark ? "#2d3a30" : "#e5e9e1",
        },
        typography: {
          fontFamily: '"DM Sans Variable", sans-serif',
          button: { textTransform: "none", fontWeight: 650, fontSize: 14 },
          h1: { fontFamily: '"Manrope Variable", sans-serif' },
          h2: { fontFamily: '"Manrope Variable", sans-serif' },
        },
        shape: { borderRadius: 12 },
        components: {
          MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
              root: { borderRadius: 9, padding: "10px 17px", gap: 9 },
              sizeLarge: { padding: "14px 23px", fontSize: 14 },
              outlined: { borderColor: dark ? "#445147" : "#dce2d8" },
            },
          },
          MuiIconButton: { styleOverrides: { root: { borderRadius: 10 } } },
          MuiDialog: { styleOverrides: { paper: { borderRadius: 20 } } },
          MuiTextField: { defaultProps: { variant: "outlined" } },
          MuiAlert: { styleOverrides: { root: { borderRadius: 12 } } },
        },
      }),
    [dark],
  );
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SessionProvider>
        <BrowserRouter>
          <Suspense
            fallback={
              <div className="main-container">
                <Loading />
              </div>
            }
          >
            <Routes>
              <Route element={<Layout dark={dark} toggleTheme={toggleTheme} />}>
                <Route index element={<Home />} />
                <Route path="learn" element={<Learn />} />
                <Route path="learn/:slug" element={<Lesson />} />
                <Route path="puzzles" element={<Puzzles />} />
                <Route path="puzzles/race" element={<Race />} />
                <Route path="puzzles/race/:id" element={<Race />} />
                <Route path="library" element={<Library />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="glossary" element={<Glossary />} />
                <Route path="games" element={<Games />} />
                <Route path="play" element={<Play />} />
                <Route path="tournaments" element={<Tournaments />} />
                <Route path="tournaments/:id" element={<Tournaments />} />
                <Route path="play/:id" element={<Game />} />
                <Route path="analysis" element={<Analysis />} />
                <Route path="uzbekistan" element={<Uzbekistan />} />
                <Route path="uzbekistan/players/:slug" element={<Player />} />
                <Route path="uzbekistan/events/:slug" element={<Event />} />
                <Route path="*" element={<MissingPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </SessionProvider>
    </ThemeProvider>
  );
}
