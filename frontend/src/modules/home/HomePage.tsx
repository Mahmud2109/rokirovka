import { useState } from "react";
import { Link } from "react-router";
import { Button, IconButton, Tooltip, Paper } from "@mui/material";
import { Chess } from "chess.js";
import Board from "../../shared/Board";
import { Icon } from "../../shared/Icon";
import { ErrorMessage, ProgressBar, SectionTitle } from "../../shared/ui";
import { useSession } from "../../app/Session";
import { useResource } from "../../shared/useResource";
import type { Stage, TrainingCatalog } from "../../shared/types";
import type { Archive, MasterGameCatalog } from "../archive/types";
import { MasterGameRow } from "../archive/UzbekistanPage";
import type { GuideSummary } from "../guides/types";
import { GuideCard } from "../guides/GuideCard";
import { PlayerPhoto } from "../archive/PlayerPhoto";
import { ratingPeriod, sortPlayers } from "../archive/ratings";
import { QuickPlayWidget } from "./QuickPlayWidget";
import {
  WEEKLY_LEADERS_BASE,
  computeXp,
  getRankInfo,
} from "../../shared/gamification";
import { OPENINGS } from "../openings/openings";
import type { Dashboard } from "../../shared/types";

const SAMPLE = "7k/8/5KQ1/8/8/8/8/8 w - - 0 1";
const modes = [
  {
    key: "practice",
    title: "O‘z darajangizda",
    text: "Vaqtsiz o‘ylang. Eng kuchli davomni toping.",
    icon: "Target",
    tag: "REYTINGLI",
  },
  {
    key: "storm",
    title: "Puzzle Storm",
    text: "Uch daqiqada ko‘proq puzzle yeching. Xato vaqtni kamaytiradi.",
    icon: "Zap",
    tag: "3 DAQIQA",
  },
  {
    key: "streak",
    title: "Puzzle Streak",
    text: "Birinchi xatogacha qancha uzoqqa borasiz?",
    icon: "Flame",
    tag: "BIR IMKONIYAT",
  },
];
export default function HomePage() {
  const { user } = useSession();
  const {
    data: stages,
    error: lessonError,
    reload: reloadLessons,
  } = useResource<Stage[]>("/curriculum/", user?.id || 0);
  const { data: training } = useResource<TrainingCatalog>("/training/");
  const { data: guides } = useResource<GuideSummary[]>(
    "/guides/",
    user?.id || 0,
  );
  const { data: archive } = useResource<Archive>("/uzbekistan/");
  const { data: masterGames } =
    useResource<MasterGameCatalog>("/master-games/");
  const { data: dash } = useResource<Dashboard>(
    user ? "/dashboard/" : null,
    user?.id || 0,
  );
  const myXp = computeXp(dash || undefined);
  const leaderboard = [
    ...WEEKLY_LEADERS_BASE,
    ...(user && myXp > 0
      ? [
          {
            name: user.name,
            city: "Siz",
            solved: dash?.puzzles_solved || 0,
            xp: myXp,
            streak: dash?.streak || 0,
            isMe: true,
          },
        ]
      : []),
  ]
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 5);
  const [sample, setSample] = useState(SAMPLE);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState("");
  const total = stages?.reduce((sum, stage) => sum + stage.lessons.length, 0);
  const nextLesson = stages
    ?.flatMap((stage) => stage.lessons)
    .find((lesson) => !lesson.completed);
  const completed =
    stages
      ?.flatMap((stage) => stage.lessons)
      .filter((lesson) => lesson.completed).length || 0;
  const featuredGuides = [
    "maxsus-yurishlar",
    "taktik-naqshlar",
    "xatodan-rejaga",
  ]
    .map((slug) => guides?.find((guide) => guide.slug === slug))
    .filter((guide): guide is GuideSummary => !!guide);
  const players = sortPlayers(
    archive?.players || [],
    "standard",
    "rating",
  ).slice(0, 3);
  const trySample = (uci: string) => {
    const board = new Chess(SAMPLE);
    board.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci[4],
    });
    if (board.isCheckmate()) {
      setSample(board.fen());
      setSolved(true);
      setFeedback("Mot! Farzin va shoh birga ishladi.");
    } else
      setFeedback(
        "Bu yurish mot emas. Qora shohning qochish kataklarini tekshiring.",
      );
  };
  return (
    <>
      <section className="home-hero">
        <div className="hero-copy">
          <span className="hero-kicker">Darslar, mashqlar va partiyalar</span>
          <h1>
            Shaxmatni <span>o‘zbekcha</span> o‘rganing.
          </h1>
          <p>
            Qoidalardan boshlab partiya tahliligacha. Darsni o‘qing, doskada
            mashq qiling va o‘rganganingizni o‘yinda sinang.
          </p>
          <div className="hero-buttons">
            <Button
              component={Link}
              to={user ? "/dashboard" : "/learn"}
              size="large"
              variant="contained"
            >
              {user ? "Mashg‘ulotlarim" : "Darslarni ochish"}
              <Icon name="ArrowRight" size={18} />
            </Button>
            <Button component={Link} to="/play" size="large" variant="outlined">
              <Icon name="Swords" size={18} />
              O‘ynash
            </Button>
          </div>
          <Link className="hero-quiet-link" to="/puzzles?mode=daily">
            <Icon name="Sun" size={16} />
            Bugungi puzzle
            <Icon name="ArrowUpRight" size={14} />
          </Link>
        </div>
        <div className="hero-art">
          <span className="hero-art-caption">Avval bitta vaziyatni sinang</span>
          <Paper component="div" className="hero-board-shell">
            <div className="hero-board-title">
              <span>
                <span className={solved ? "sample-success-dot" : "white-dot"} />
                {solved ? "Mot qo‘yildi" : "Oq yuradi"}
              </span>
              <span>1 yurishda mot</span>
            </div>
            <Board
              fen={sample}
              onMove={trySample}
              disabled={solved}
              label="Bir yurishdagi mot namunasi"
            />
            <div className="hero-board-note" aria-live="polite">
              <span>
                <Icon name={solved ? "CheckCircle2" : "Lightbulb"} size={18} />
                {feedback || "Farzinni yurgizib, mot qo‘yib ko‘ring."}
              </span>
              <Tooltip title={solved ? "Qayta sinash" : "Ishora"}>
                <IconButton
                  aria-label={
                    solved ? "Namunani qayta boshlash" : "Namunaga ishora"
                  }
                  onClick={() => {
                    if (solved) {
                      setSample(SAMPLE);
                      setSolved(false);
                      setFeedback("");
                    } else
                      setFeedback(
                        "Farzin g7 ga borsa, shohning barcha yo‘llari yopiladi.",
                      );
                  }}
                >
                  <Icon
                    name={solved ? "RotateCcw" : "ArrowUpRight"}
                    size={17}
                  />
                </IconButton>
              </Tooltip>
            </div>
          </Paper>
          <div className="hero-art-footer">
            <span>O‘quv namunasi</span>
            <Link to="/puzzles">
              Yana ko‘proq vaziyat
              <Icon name="ArrowUpRight" size={14} />
            </Link>
          </div>
        </div>
      </section>
      <QuickPlayWidget />
      <nav className="home-catalog-line" aria-label="O‘quv materiallari">
        <Link to="/learn">
          <strong>{total ?? "…"}</strong>
          <span>amaliy dars</span>
        </Link>
        <Link to="/puzzles">
          <strong>{training?.total.toLocaleString() || "…"}</strong>
          <span>saralangan puzzle</span>
        </Link>
        <Link to="/guides">
          <strong>{guides?.length ?? "…"}</strong>
          <span>o‘zbekcha qo‘llanma</span>
        </Link>
        <Link to="/games">
          <strong>6</strong>
          <span>o‘quv o‘yini</span>
        </Link>
      </nav>
      <section className="home-section home-journey">
        <SectionTitle
          eyebrow="YO‘L XARITASI"
          title="Darslar va yo‘l xaritasi"
          to="/learn"
          label="To‘liq yo‘l xaritasi"
        />
        <ErrorMessage message={lessonError} onRetry={reloadLessons} />
        {!lessonError && (
          <div className="home-study-layout">
            <Paper component="aside" className="home-lesson-pick">
              <span className="home-lesson-label">
                <Icon name="GraduationCap" size={18} />
                {user ? "Navbatdagi dars" : "Shu darsdan boshlang"}
              </span>
              <h3>
                {nextLesson?.title ||
                  (stages ? "Darslar bajarildi" : "Darslar yuklanmoqda")}
              </h3>
              <p>
                {nextLesson?.summary ||
                  (stages
                    ? "O‘rganganlaringizni puzzle va partiyalarda sinab ko‘ring."
                    : "Qoidalar, taktika va endshpil bo‘yicha amaliy darslar.")}
              </p>
              {nextLesson && (
                <span className="home-lesson-meta">
                  <Icon name="Clock3" size={14} />
                  {nextLesson.minutes} daqiqa<span>·</span>
                  {nextLesson.exercise_count} amaliy mashq
                </span>
              )}
              {user && !!total && (
                <div className="home-learning-progress">
                  <span>
                    {completed} / {total} dars bajarildi
                  </span>
                  <ProgressBar
                    value={(completed / total) * 100}
                    label="Bajarilgan darslar"
                  />
                </div>
              )}
              <Button
                component={Link}
                to={nextLesson ? "/learn/" + nextLesson.slug : "/puzzles"}
                variant="contained"
                disabled={!stages}
              >
                {nextLesson
                  ? completed
                    ? "Darsni davom ettirish"
                    : "Birinchi darsni ochish"
                  : "Puzzlelarni ochish"}
                <Icon name="ArrowRight" size={16} />
              </Button>
              <Link className="text-link" to="/guides/birinchi-hafta">
                Birinchi hafta uchun reja
                <Icon name="ArrowUpRight" size={14} />
              </Link>
            </Paper>
            <div className="home-stage-list">
              {stages?.map((stage) => (
                <Link
                  key={stage.slug}
                  className="home-stage-row"
                  to={"/learn?stage=" + stage.slug}
                >
                  <span className="home-stage-number">
                    {String(stage.order).padStart(2, "0")}
                  </span>
                  <div>
                    <h3>{stage.title}</h3>
                    <span>
                      {stage.lessons.length} dars ·{" "}
                      {stage.lessons.reduce(
                        (sum, lesson) => sum + lesson.minutes,
                        0,
                      )}{" "}
                      daqiqa
                    </span>
                  </div>
                  {user && (
                    <small>
                      {
                        stage.lessons.filter((lesson) => lesson.completed)
                          .length
                      }
                      /{stage.lessons.length}
                    </small>
                  )}
                  <Icon name="ArrowUpRight" size={17} />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
      <section className="home-section">
        <SectionTitle
          eyebrow="PUZZLE"
          title="Mashq rejimlari"
          to="/puzzles"
          label="Barcha mashqlar"
        />
        <div className="home-training-grid">
          {modes.map((mode) => (
            <Paper
              component={Link}
              to={"/puzzles?mode=" + mode.key}
              className={"home-training-card " + mode.key}
              key={mode.key}
            >
              <div className="home-training-top">
                <span className="home-training-icon">
                  <Icon name={mode.icon} size={23} />
                </span>
                <span>{mode.tag}</span>
                <Icon name="ArrowUpRight" size={18} />
              </div>
              <h3>{mode.title}</h3>
              <p>{mode.text}</p>
              <span className="training-card-link">
                Boshlash
                <Icon name="ArrowRight" size={16} />
              </span>
            </Paper>
          ))}
        </div>
        <Paper component={Link} className="home-race-strip" to="/puzzles/race">
          <span>
            <Icon name="Users" size={22} />
          </span>
          <div>
            <strong>Puzzle poygasi</strong>
            <span>2–8 kishi · bir xil vaziyatlar · 3 daqiqa</span>
          </div>
          <Icon name="ArrowUpRight" size={20} />
        </Paper>
      </section>
      <section className="home-section">
        <SectionTitle
          eyebrow="DEBYUTLAR"
          title="Debyutlar trenajyori"
          to="/openings"
          label="Barcha debyutlar"
        />
        <div className="rk-home-openings">
          {OPENINGS.slice(0, 4).map((op) => (
            <Paper
              component={Link}
              to={`/openings/${op.slug}`}
              key={op.slug}
              className="rk-mini-opening"
            >
              <div className="rk-mini-opening__top">
                <span className="rk-eco notranslate">{op.eco}</span>
                <span className="muted">
                  {op.side === "white" ? "Oq bilan" : "Qora bilan"}
                </span>
              </div>
              <h3>{op.title}</h3>
              <p>{op.subtitle}</p>
              <span className="training-card-link">
                Mashq qilish
                <Icon name="ArrowRight" size={15} />
              </span>
            </Paper>
          ))}
        </div>
      </section>
      <section className="home-section">
        <div className="rk-community-grid">
          <Paper component="div" className="panel rk-leaderboard">
            <div className="rk-lb-head">
              <div>
                <span className="overline">MUSOBAQA</span>
                <h3>Hafta yetakchilari</h3>
              </div>
              <Link className="text-link" to="/ratings">
                To‘liq reyting
                <Icon name="ArrowUpRight" size={16} />
              </Link>
            </div>
            <div className="rk-lb-list">
              {leaderboard.map((entry, idx) => {
                const rank = getRankInfo(entry.xp);
                return (
                  <div
                    key={entry.name + idx}
                    className={"rk-lb-row" + (entry.isMe ? " is-me" : "")}
                  >
                    <span className={`rk-lb-pos rank-${idx + 1}`}>
                      {idx + 1}
                    </span>
                    <div className="rk-lb-info">
                      <strong>{entry.name}</strong>
                      <span>
                        {rank.icon} {rank.label} · {entry.solved} masala · 🔥{" "}
                        {entry.streak} kun
                      </span>
                    </div>
                    <strong className="rk-lb-xp notranslate">
                      {entry.xp.toLocaleString()} XP
                    </strong>
                  </div>
                );
              })}
            </div>
          </Paper>

          <Paper component="div" className="rk-telegram-card">
            <div className="rk-tg-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
              </svg>
            </div>
            <span className="rk-tg-badge">Telegram-bot · @RokirovkaUzBot</span>
            <h3>Har kuni «Kunlik masala» va turnir xabarlari</h3>
            <p>
              Telegram-botga obuna bo‘ling — har tong yangi taktik masala,
              do‘stona turnirlar haqida eslatma va shaxsiy natijalar to‘g‘ridan-to‘g‘ri
              Telegram’da keladi.
            </p>
            <Button
              component="a"
              href="https://t.me/RokirovkaUzBot"
              target="_blank"
              rel="noopener noreferrer"
              variant="contained"
              className="rk-tg-btn"
            >
              Telegram-botga ulanish
              <Icon name="ArrowUpRight" size={17} />
            </Button>
          </Paper>
        </div>
      </section>
      <section className="home-section">
        <SectionTitle
          eyebrow="O‘QISH UCHUN"
          title="O‘zbekcha qo‘llanmalar"
          to="/guides"
          label="Barcha qo‘llanmalar"
        />
        <div className="home-guide-grid">
          {featuredGuides.map((guide) => (
            <GuideCard guide={guide} key={guide.slug} />
          ))}
        </div>
      </section>
      <section className="home-uzbek-section">
        <div className="home-uzbek-copy">
          <span className="hero-kicker">
            <Icon name="Flag" size={16} />
            O‘zbekiston shaxmati
          </span>
          <h2>Shaxmatchilar va natijalar</h2>
          <p>
            FIDE reytinglari, tanlangan musobaqalar natijalari va qayta ko‘rish
            uchun partiyalar.
          </p>
          <Button component={Link} to="/uzbekistan" variant="contained">
            Arxivni ochish
            <Icon name="ArrowUpRight" size={17} />
          </Button>
        </div>
        <Paper component="div" className="home-players">
          <div className="home-players-heading">
            <span>O‘zbekiston vakillari</span>
            <span>FIDE · klassik</span>
          </div>
          {players.map((player) => (
            <Link to={"/uzbekistan/players/" + player.slug} key={player.slug}>
              <PlayerPhoto name={player.name} photo={player.details.photo} />
              <div>
                <strong>{player.name}</strong>
                <span>{player.title} · O‘zbekiston</span>
              </div>
              <div>
                <strong>{player.rating?.standard || "—"}</strong>
                <span>
                  {player.rating ? ratingPeriod(player.rating.period) : "—"}
                </span>
              </div>
              <Icon name="ArrowUpRight" size={16} />
            </Link>
          ))}
          <span className="home-players-source">
            <Icon name="CheckCircle2" size={13} />
            Reytinglar sanasi va manbasi profilda ko‘rsatilgan.
          </span>
        </Paper>
      </section>
      {(masterGames?.games.length || 0) > 0 && (
        <section className="home-section">
          <SectionTitle
            title="Mashhur partiyalar"
            to="/master-games"
            label="To‘plamni ochish"
          />
          <Paper component="div" className="panel">
            {["morphy-opera-1858", "wei-yi-sindarov-2025-world-cup-final"].map(
              (slug) => {
                const game = masterGames?.games.find((g) => g.slug === slug);
                return game ? (
                  <MasterGameRow game={game} key={game.slug} />
                ) : null;
              },
            )}
          </Paper>
        </section>
      )}
    </>
  );
}
