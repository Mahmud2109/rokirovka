import { useState } from "react";
import { Link } from "react-router";
import { Button, IconButton, Tooltip } from "@mui/material";
import { Chess } from "chess.js";
import Board from "../../shared/Board";
import { Icon } from "../../shared/Icon";
import { SectionTitle } from "../../shared/ui";
import { useSession } from "../../app/Session";
import { useResource } from "../../shared/useResource";
import type { Stage, TrainingCatalog } from "../../shared/types";
import type { Archive } from "../archive/types";
import type { GuideSummary } from "../guides/types";
import { GuideCard } from "../guides/GuideCard";

const SAMPLE = "7k/8/5KQ1/8/8/8/8/8 w - - 0 1";
const modes = [
  {
    key: "practice",
    title: "O‘z darajangizda",
    text: "Vaqtsiz o‘ylang. Eng kuchli davomni toping.",
    icon: "Target",
    tag: "REYTINGLI",
    number: "01",
  },
  {
    key: "storm",
    title: "Puzzle Storm",
    text: "Uch daqiqa. Aniqlik. Yangi shaxsiy rekord.",
    icon: "Zap",
    tag: "3 DAQIQA",
    number: "3:00",
  },
  {
    key: "streak",
    title: "Puzzle Streak",
    text: "Birinchi xatogacha qancha uzoqqa borasiz?",
    icon: "Flame",
    tag: "BIR IMKONIYAT",
    number: "03",
  },
];
export default function HomePage() {
  const { user } = useSession();
  const { data: stages } = useResource<Stage[]>("/curriculum/", user?.id || 0);
  const { data: training } = useResource<TrainingCatalog>("/training/");
  const { data: guides } = useResource<GuideSummary[]>(
    "/guides/",
    user?.id || 0,
  );
  const { data: archive } = useResource<Archive>("/uzbekistan/");
  const [sample, setSample] = useState(SAMPLE);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState("");
  const total = stages?.reduce((sum, stage) => sum + stage.lessons.length, 0);
  const nextLesson = stages
    ?.flatMap((stage) => stage.lessons)
    .find((lesson) => !lesson.completed);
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
          <span className="hero-kicker">
            <span className="live-dot" />
            O‘zbekcha shaxmat makoni
          </span>
          <h1>
            Yaxshi yurish
            <br />
            <span>tushunishdan</span>
            <br />
            boshlanadi.
          </h1>
          <p>
            Shaxmatni o‘zbekcha o‘rganing. Dars, puzzle va haqiqiy partiya — bir
            makonda.
          </p>
          <div className="hero-buttons">
            <Button
              component={Link}
              to={user ? "/dashboard" : "/learn"}
              size="large"
              variant="contained"
            >
              {user ? "Davom etish" : "O‘rganishni boshlash"}
              <Icon name="ArrowRight" size={18} />
            </Button>
            <Button component={Link} to="/play" size="large" variant="outlined">
              <Icon name="Swords" size={18} />
              O‘ynash
            </Button>
          </div>
          <Link className="hero-quiet-link" to="/puzzles?mode=daily">
            <Icon name="Sun" size={16} />
            Bugungi puzzle’ni sinab ko‘ring
            <Icon name="ArrowUpRight" size={14} />
          </Link>
        </div>
        <div className="hero-art">
          <span className="hero-art-caption">DOSKADA BIR G‘OYA</span>
          <div className="hero-board-shell">
            <div className="hero-board-title">
              <span>
                <span className={solved ? "sample-success-dot" : "white-dot"} />
                {solved ? "Yaxshi topdingiz" : "Oq yuradi"}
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
          </div>
          <div className="hero-art-footer">
            <span>O‘quv namunasi</span>
            <Link to="/puzzles">
              Yana ko‘proq vaziyat
              <Icon name="ArrowUpRight" size={14} />
            </Link>
          </div>
          <div className="hero-line-art" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </div>
      </section>
      <div className="home-facts">
        <div>
          <strong>{total || "…"}</strong>
          <span>amaliy dars</span>
        </div>
        <div>
          <strong>{training?.total.toLocaleString() || "…"}</strong>
          <span>saralangan puzzle</span>
        </div>
        <div>
          <strong>{guides?.length || "…"}</strong>
          <span>o‘zbekcha qo‘llanma</span>
        </div>
        <div>
          <strong>6</strong>
          <span>o‘quv o‘yini</span>
        </div>
        <Link to="/guides/birinchi-hafta">
          Birinchi haftangiz uchun reja
          <Icon name="ArrowUpRight" size={17} />
        </Link>
      </div>
      <section className="home-section home-journey">
        <SectionTitle
          eyebrow="BIRINCHI QADAM"
          title="Qayerdan boshlaymiz?"
          to="/learn"
          label="To‘liq yo‘l xaritasi"
        />
        <div className="journey-grid">
          {stages?.slice(0, 3).map((stage, i) => {
            const completed = stage.lessons.filter(
              (lesson) => lesson.completed,
            ).length;
            return (
              <Link
                className="journey-card"
                key={stage.slug}
                to={"/learn?stage=" + stage.slug}
              >
                <div className="journey-top">
                  <span className="journey-number">0{i + 1}</span>
                  <span
                    className="journey-icon"
                    style={{ background: stage.color }}
                  >
                    <Icon name={stage.icon} size={23} />
                  </span>
                </div>
                <h3>{stage.title}</h3>
                <p>{stage.subtitle}</p>
                <div className="journey-bottom">
                  <span>
                    {stage.lessons.length} dars<span>·</span>
                    {stage.lessons.reduce((n, l) => n + l.minutes, 0)} daqiqa
                  </span>
                  <Icon name="ArrowUpRight" size={17} />
                </div>
                <div
                  className="journey-progress"
                  aria-label={completed + " ta dars bajarildi"}
                >
                  <span
                    style={{
                      width: (completed / stage.lessons.length) * 100 + "%",
                    }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
        {nextLesson && (
          <Link className="home-next-lesson" to={"/learn/" + nextLesson.slug}>
            <span>
              <Icon name="Play" size={16} />
              {user ? "Navbatdagi dars" : "Tavsiya etilgan boshlanish"}
            </span>
            <strong>{nextLesson.title}</strong>
            <span>
              {nextLesson.minutes} daqiqa
              <Icon name="ArrowRight" size={16} />
            </span>
          </Link>
        )}
      </section>
      <section className="home-section">
        <SectionTitle
          eyebrow="AMALDA KUCHAYING"
          title="Bugungi mashqni tanlang."
          to="/puzzles"
          label="Barcha mashqlar"
        />
        <div className="home-training-grid">
          {modes.map((mode) => (
            <Link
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
              <div className="training-card-number" aria-hidden="true">
                {mode.number}
              </div>
              <h3>{mode.title}</h3>
              <p>{mode.text}</p>
              <span className="training-card-link">
                Boshlash
                <Icon name="ArrowRight" size={16} />
              </span>
            </Link>
          ))}
        </div>
        <Link className="home-race-strip" to="/puzzles/race">
          <span>
            <Icon name="Users" size={22} />
          </span>
          <div>
            <strong>Do‘stlar bilan bir xil vaziyat. Bir vaqtda start.</strong>
            <span>Puzzle poygasi · 2–8 kishi</span>
          </div>
          <Icon name="ArrowUpRight" size={20} />
        </Link>
      </section>
      <section className="home-section">
        <SectionTitle
          eyebrow="BILIM JAVONI"
          title="O‘qishdan yaxshi odatga."
          to="/guides"
          label="Barcha qo‘llanmalar"
        />
        <div className="home-guide-grid">
          {guides?.slice(0, 3).map((guide) => (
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
          <h2>
            Bizning doska.
            <br />
            <span>Jahon sahnasi.</span>
          </h2>
          <p>
            Shaxmatchilarimiz, rasmiy natijalar va har mavsumning muhim
            partiyalari.
          </p>
          <Button component={Link} to="/uzbekistan" variant="contained">
            Kuzatib boring
            <Icon name="ArrowUpRight" size={17} />
          </Button>
        </div>
        <div className="home-players">
          <div className="home-players-heading">
            <span>O‘zbekiston vakillari</span>
            <span>FIDE standard</span>
          </div>
          {archive?.players.slice(0, 3).map((player) => (
            <Link to={"/uzbekistan/players/" + player.slug} key={player.slug}>
              <span
                className="home-player-avatar"
                style={{ background: player.color }}
              >
                {player.name
                  .split(" ")
                  .map((name) => name[0])
                  .join("")}
              </span>
              <div>
                <strong>{player.name}</strong>
                <span>{player.title} · O‘zbekiston</span>
              </div>
              <div>
                <strong>{player.rating?.standard || "—"}</strong>
                <span>{player.rating?.period.slice(0, 7) || "—"}</span>
              </div>
              <Icon name="ArrowUpRight" size={16} />
            </Link>
          ))}
          <span className="home-players-source">
            <Icon name="CheckCircle2" size={13} />
            Reytinglar sanasi va manbasi profilda ko‘rsatilgan.
          </span>
        </div>
      </section>
    </>
  );
}
