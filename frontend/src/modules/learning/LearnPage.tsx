import { Link, useSearchParams } from "react-router";
import { Button } from "@mui/material";
import { useResource } from "../../shared/useResource";
import {
  PageIntro,
  Loading,
  ErrorMessage,
  ProgressBar,
  Pill,
} from "../../shared/ui";
import { Icon } from "../../shared/Icon";
import type { Stage } from "../../shared/types";

export default function LearnPage() {
  const { data, loading, error } = useResource<Stage[]>("/curriculum/");
  const [params, setParams] = useSearchParams();
  const active = params.get("stage") || "all";
  const completed =
    data?.flatMap((s) => s.lessons).filter((l) => l.completed).length || 0;
  const total = data?.flatMap((s) => s.lessons).length || 30;
  return (
    <>
      <PageIntro
        eyebrow="SHAXSIY YO‘L XARITANGIZ"
        title="Tushunishdan mahoratgacha."
        description="Har bosqichda yangi g‘oya. Har darsda haqiqiy doska. O‘zingizga qulay sur’atda o‘rganing."
        action={
          <div className="roadmap-progress">
            <span>
              <strong>{completed}</strong> / {total} dars
            </span>
            <ProgressBar value={(completed / total) * 100} />
            <small className="muted">
              Har bir to‘g‘ri yechim — oldinga qadam.
            </small>
          </div>
        }
      />
      <div className="filter-row">
        <Button
          variant={active === "all" ? "contained" : "text"}
          onClick={() => setParams({})}
        >
          Barcha bosqichlar
        </Button>
        {data?.map((s) => (
          <Button
            key={s.slug}
            variant={active === s.slug ? "contained" : "text"}
            onClick={() => setParams({ stage: s.slug })}
          >
            {s.order}. {s.title.split(" ").slice(0, 2).join(" ")}
          </Button>
        ))}
      </div>
      <ErrorMessage message={error} />
      {loading && <Loading />}
      <div className="roadmap">
        {data
          ?.filter((s) => active === "all" || s.slug === active)
          .map((stage) => (
            <section className="roadmap-stage" key={stage.slug}>
              <div className="stage-rail">
                <span style={{ background: stage.color }}>
                  <Icon name={stage.icon} size={25} />
                </span>
                <i />
              </div>
              <div className="stage-content">
                <div className="stage-heading">
                  <div>
                    <span className="overline">
                      {String(stage.order).padStart(2, "0")} — BOSQICH
                    </span>
                    <h2>{stage.title}</h2>
                    <p>{stage.description}</p>
                  </div>
                  <Pill>
                    {stage.lessons.filter((l) => l.completed).length} /{" "}
                    {stage.lessons.length}
                  </Pill>
                </div>
                <div className="lesson-list">
                  {stage.lessons.map((lesson) => (
                    <Link
                      key={lesson.slug}
                      to={`/learn/${lesson.slug}`}
                      className={`lesson-row ${lesson.completed ? "completed" : ""}`}
                    >
                      <span className="lesson-status">
                        {lesson.completed ? (
                          <Icon name="Check" size={19} />
                        ) : (
                          String(lesson.order).padStart(2, "0")
                        )}
                      </span>
                      <div>
                        <h3>{lesson.title}</h3>
                        <p>{lesson.summary}</p>
                      </div>
                      <span className="lesson-minutes">
                        <Icon name="Clock3" size={14} />
                        {lesson.minutes} daq
                      </span>
                      <Icon name="ArrowUpRight" size={18} />
                    </Link>
                  ))}
                </div>
                <div className="stage-objectives">
                  {stage.objectives.map((o) => (
                    <span key={o}>
                      <Icon name="CheckCircle2" size={14} />
                      {o}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          ))}
      </div>
      <div className="info-callout">
        <Icon name="Lightbulb" />
        <p>
          Barcha darslar ochiq. Bosqichlar tavsiya etilgan ketma-ketlikni
          ko‘rsatadi; kerakli mavzuga istalgan payt qaytishingiz mumkin.
        </p>
        <Link to="/glossary">
          Atamalar lug‘ati
          <Icon name="ArrowUpRight" size={15} />
        </Link>
      </div>
    </>
  );
}
