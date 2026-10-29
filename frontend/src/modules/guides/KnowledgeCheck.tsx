import { useId, useState } from "react";
import { Alert, ButtonBase } from "@mui/material";
import { Icon } from "../../shared/Icon";
import type { StudyQuestion } from "./types";

export function KnowledgeCheck({ question }: { question: StudyQuestion }) {
  const [choice, setChoice] = useState<number | null>(null);
  const id = useId();
  const correct = choice === question.answer;
  return (
    <div className="knowledge-check">
      <span className="overline">
        <Icon name="CircleHelp" size={16} />
        O‘zingizni tekshiring
      </span>
      <fieldset>
        <legend>{question.prompt}</legend>
        <div
          className="knowledge-choices"
          aria-describedby={choice === null ? undefined : id}
        >
          {question.choices.map((text, i) => (
            <ButtonBase
              type="button"
              key={text}
              aria-pressed={choice === i}
              onClick={() => setChoice(i)}
            >
              <span>{String.fromCharCode(65 + i)}</span>
              {text}
              {choice === i && (
                <Icon name={correct ? "CheckCircle2" : "RotateCcw"} size={18} />
              )}
            </ButtonBase>
          ))}
        </div>
      </fieldset>
      {choice !== null && (
        <Alert id={id} severity={correct ? "success" : "info"}>
          <strong>{correct ? "To‘g‘ri." : "Bu javob mos kelmadi."}</strong>{" "}
          {question.explanation}
        </Alert>
      )}
    </div>
  );
}
