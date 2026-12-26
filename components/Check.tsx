"use client";
import { useState } from "react";
import type { Question } from "@/lib/types";
import { ribbon } from "@/lib/ribbon";
import { tick } from "@/lib/motion";
import { Icon } from "./ui";

/** Three answers. A wrong one drops off its nail and says why; the right one stays standing. */
export function Check({ question, heading, onFirst, onRight, onReread }: {
  question: Question;
  heading: string;
  onFirst?: (right: boolean) => void;
  onRight: () => void;
  onReread: () => void;
}) {
  const [tried, setTried] = useState<number[]>([]);
  const solved = tried.includes(question.answer);
  const last = tried.at(-1);
  // Some questions carry one explanation for all answers. It names the right one, so keep it until then.
  const shared = question.options.every((o) => o.why === question.options[0].why);

  const pick = (i: number) => {
    if (solved || tried.includes(i)) return;
    const right = i === question.answer;
    if (!tried.length) onFirst?.(right);
    setTried([...tried, i]);
    tick();
    if (right) {
      ribbon()?.pluck();
      onRight();
    }
  };

  return (
    <div className="check">
      <ol>
        {question.options.map((o, i) => {
          const state = !tried.includes(i) ? (solved ? "rest" : "") : i === question.answer ? "right" : "wrong";
          const why = state === "right" || (i === last && !shared) ? o.why : "";
          return (
            <li key={i} data-state={state} style={{ "--i": i } as React.CSSProperties}>
              <button onClick={() => pick(i)} aria-disabled={solved || state !== ""}>
                <span className="answer">
                  {o.text}
                  {state === "right" && <Icon name="check" />}
                  {state === "wrong" && <Icon name="close" />}
                </span>
              </button>
              <p role="status">{why || (state === "wrong" && i === last ? "Not this one." : "")}</p>
            </li>
          );
        })}
      </ol>
      {tried.length > 0 && !solved && (
        <button className="reread" onClick={onReread}>
          <Icon name="arrow" turn={Math.PI} /> Look again at “{heading}”
        </button>
      )}
    </div>
  );
}
