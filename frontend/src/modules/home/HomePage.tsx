import { Link } from "react-router";
import { Button } from "@mui/material";
import Board from "../../shared/Board";
import { Icon } from "../../shared/Icon";
import { SectionTitle, Pill } from "../../shared/ui";
import { useSession } from "../../app/Session";
import { useResource } from "../../shared/useResource";
import type { Stage, TrainingCatalog } from "../../shared/types";

const modes = [
  {
    slug: "storm",
    title: "Puzzle Storm",
    text: "3 daqiqa. Tezlik, aniqlik va yangi rekord.",
    icon: "Zap",
    color: "#f1dcb9",
    tag: "TEZKOR MASHQ",
  },
  {
    slug: "practice",
    title: "O‘z darajangizda",
    text: "Sizga mos vaziyat. O‘ylang, hisoblang, toping.",
    icon: "Target",
    color: "#dbe8ce",
    tag: "REYTINGLI PUZZLE",
  },
  {
    slug: "streak",
    title: "Puzzle Streak",
    text: "Qancha uzoqqa bora olasiz? Har yurish muhim.",
    icon: "Flame",
    color: "#e9d7e2",
    tag: "KETMA-KET YECHING",
  },
];
export default function HomePage() {
  const { user } = useSession();
  const { data: stages } = useResource<Stage[]>("/curriculum/");
  const { data: training } = useResource<TrainingCatalog>("/training/");
  return (
    <>
      <section className="home-hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span />
            O‘ZBEKCHA SHAXMAT MAKONI
          </div>
          <h1>
            Har yurishda
            <br />
            bir qadam <span>oldinga.</span>
          </h1>
          <p>
            Shaxmatni tushunib o‘rganing. G‘oyani doskada sinang, mahoratingizni
            o‘stiring va o‘z yo‘lingizni toping.
          </p>
          <div className="hero-buttons">
            <Button
              component={Link}
              to={user ? "/dashboard" : "/learn"}
              variant="contained"
              size="large"
            >
              {user ? "Davom etish" : "O‘rganishni boshlash"}
              <Icon name="ArrowUpRight" size={20} />
            </Button>
            <Button
              component={Link}
              to="/puzzles?mode=daily"
              variant="outlined"
              size="large"
            >
              <Icon name="Target" size={19} />
              Bugungi puzzle
            </Button>
          </div>
          <div className="hero-details">
            <span>
              <Icon name="CheckCircle2" size={16} />
              Boshlovchilar uchun ham
            </span>
            <span>
              <Icon name="CheckCircle2" size={16} />
              Birinchi mashq — hoziroq
            </span>
          </div>
        </div>
        <div className="hero-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <span className="art-spark s1">✳</span>
          <span className="art-spark s2">+</span>
          <div className="board-float">
            <div className="board-float-top">
              <span>
                <span className="live-dot" />
                IMKONIYATNI KO‘RYAPSIZMI?
              </span>
              <Icon name="MoreHorizontal" size={20} />
            </div>
            <Board
              fen="7k/8/5KQ1/8/8/8/8/8 w - - 0 1"
              disabled
              label="Bir yurishdagi mot namunasi"
            />
            <div className="board-float-bottom">
              <div className="piece-mark">♔</div>
              <span>
                <strong>Oq yuradi va yutadi.</strong>
                <small>Mot ba’zan bir yurish masofasida.</small>
              </span>
              <Link to="/puzzles?mode=daily" aria-label="Puzzle yechish">
                <Icon name="ArrowUpRight" />
              </Link>
            </div>
          </div>
          <div className="floating-note note-top">
            <span className="note-icon">
              <Icon name="Sparkles" />
            </span>
            <span>
              <strong>Bilimni amalda sinang</strong>
              <small>Har darsda interaktiv doska</small>
            </span>
          </div>
          <div className="floating-note note-bottom">
            <span className="note-icon amber">
              <Icon name="Zap" />
            </span>
            <span>
              <strong>O‘zingizdan o‘zib boring</strong>
              <small>Yangi kun. Yangi imkoniyat.</small>
            </span>
          </div>
        </div>
      </section>
      <div className="feature-strip">
        <div>
          <Icon name="GraduationCap" />
          <span>
            <strong>
              {stages?.reduce((sum, s) => sum + s.lessons.length, 0) || "30"} ta
              amaliy dars
            </strong>
            <small>Noldan boshlab, izchil</small>
          </span>
        </div>
        <div>
          <Icon name="Target" />
          <span>
            <strong>
              {training ? training.total.toLocaleString() : "…"} ta puzzle
            </strong>
            <small>Turli mavzu va darajada</small>
          </span>
        </div>
        <div>
          <Icon name="Grid2X2" />
          <span>
            <strong>O‘ynab o‘rganing</strong>
            <small>Doska bilan jonli muloqot</small>
          </span>
        </div>
        <div>
          <Icon name="Flag" />
          <span>
            <strong>O‘zbekiston shaxmati</strong>
            <small>Qahramonlarimizni kuzating</small>
          </span>
        </div>
      </div>
      <section className="home-section">
        <SectionTitle
          eyebrow="BIRINCHI QADAMINGIZ"
          title="Katta o‘yin kichik qadamdan boshlanadi."
          to="/learn"
          label="Yo‘l xaritasini ochish"
        />
        <div className="path-grid">
          {(stages || []).slice(0, 3).map((stage, i) => (
            <Link
              key={stage.slug}
              to={`/learn?stage=${stage.slug}`}
              className="path-card"
            >
              <div className="path-card-top">
                <span className="stage-number">0{i + 1}</span>
                <div className="path-icon" style={{ background: stage.color }}>
                  <Icon name={stage.icon} size={36} />
                </div>
                <Icon name="ArrowUpRight" />
              </div>
              <Pill>{stage.lessons.length} ta dars</Pill>
              <h3>{stage.title}</h3>
              <p>{stage.subtitle}</p>
              <div className="path-line">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="home-section">
        <SectionTitle
          eyebrow="MIYANGIZNI QIZDIRING"
          title="Bugun qaysi mashqni tanlaysiz?"
          to="/puzzles"
          label="Barcha mashqlar"
        />
        <div className="mode-grid">
          {modes.map((mode) => (
            <Link
              className="mode-card"
              key={mode.slug}
              to={`/puzzles?mode=${mode.slug}`}
              style={{ "--card-accent": mode.color } as React.CSSProperties}
            >
              <div className="mode-symbol">
                <Icon name={mode.icon} size={32} />
              </div>
              <span className="overline">{mode.tag}</span>
              <h3>{mode.title}</h3>
              <p>{mode.text}</p>
              <span className="mode-link">
                Mashqni boshlash <Icon name="ArrowRight" size={17} />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="uzbek-banner">
        <div className="banner-art" aria-hidden="true">
          <span>♞</span>
          <i />
          <i />
          <i />
        </div>
        <div>
          <div className="eyebrow">
            <span />
            BIZNING SHAXMAT
          </div>
          <h2>
            Ilhom olish uchun
            <br />
            uzoqqa borish shart emas.
          </h2>
          <p>
            O‘zbek shaxmatchilari, unutilmas partiyalar va xalqaro maydondagi
            natijalar. Kuzating. Tushuning. O‘rganing.
          </p>
          <Button component={Link} to="/uzbekistan" variant="contained">
            O‘zbekiston shaxmati
            <Icon name="ArrowUpRight" size={18} />
          </Button>
        </div>
      </section>
      <section className="closing-note">
        <span className="overline">O‘ZINGIZ UCHUN O‘YNANG</span>
        <h2>Eng yaxshi keyingi yurish — boshlash.</h2>
        <p>
          Bir dars, bir puzzle, bir yangi g‘oya. Bugungi kichik mashq ertangi
          o‘yiningizni o‘zgartiradi.
        </p>
        <Link className="text-link" to="/learn">
          Birinchi darsga o‘tish
          <Icon name="ArrowUpRight" />
        </Link>
      </section>
    </>
  );
}
