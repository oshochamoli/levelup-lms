"use client";
import { useState } from "react";
import { isCheck, type Entry, type Teach } from "@/lib/types";
import { go } from "@/lib/nav";
import { update, useProgress } from "@/lib/progress";
import { ribbon } from "@/lib/ribbon";
import { Shell } from "./Shell";
import { Check } from "./Check";
import { FigureView } from "./figures";
import { Icon } from "./ui";

export function Lesson({ entry }: { entry: Entry }) {
  const { beats, recap } = entry.lesson!;
  const p = useProgress();
  const [i, setI] = useState(() => {
    const asked = beats.findIndex((b) => b.id === window.location.hash.slice(1));
    return asked >= 0 ? asked : Math.min(p.at[entry.id] ?? 0, beats.length);
  });
  const [back, setBack] = useState(false);
  const [solved, setSolved] = useState<Record<string, boolean>>({});
  /** Set while rereading a beat from a question, to offer the way back. */
  const [question, setQuestion] = useState<number>();

  const beat = beats[i];
  const move = (to: number, from?: number) => {
    setBack(to < i);
    setI(to);
    setQuestion(from);
    update((s) => ({ at: { ...s.at, [entry.id]: to } }));
  };
  const close = () => go("/", document.querySelector("[data-field]"));
  const finish = () => {
    update((s) => {
      const at = { ...s.at };
      delete at[entry.id];
      return { at, done: { ...s.done, [entry.id]: Date.now() } };
    });
    close();
  };
  const next = () => (question !== undefined ? move(question) : beat ? move(i + 1) : finish());
  const solve = (id: string) => {
    if (!solved[id]) ribbon()?.pluck();
    setSolved((s) => ({ ...s, [id]: true }));
  };

  const check = beat && isCheck(beat) ? beat : undefined;
  const teach = beat && !isCheck(beat) ? beat : undefined;
  const ready = !beat || solved[beat.id] || (!!teach && !teach.figure);

  return (
    <Shell
      level={entry.level}
      progress={(i + 1) / (beats.length + 1)}
      spoken={beat ? `Part ${i + 1} of ${beats.length}` : "The end"}
      part={beat?.id ?? "recap"}
      back={back}
      full={!check && !teach?.figure}
      onClose={close}
      onNext={next}
      onBack={i ? () => move(i - 1) : undefined}
      words={
        check ? (
          <h1 tabIndex={-1} className="ask">{check.check.q}</h1>
        ) : teach ? (
          <>
            <h1 tabIndex={-1}>{teach.heading}</h1>
            {teach.text && <p>{teach.text}</p>}
            {teach.code && <pre>{teach.code}</pre>}
          </>
        ) : (
          <>
            <h1 tabIndex={-1}>{recap.length ? "Now you can say" : entry.title}</h1>
            {recap.length ? (
              <ol className="recap">
                {recap.map((r, n) => <li key={r} style={{ "--i": n } as React.CSSProperties}>{r}</li>)}
              </ol>
            ) : (
              <p>{entry.summary}</p>
            )}
          </>
        )
      }
      stage={
        check ? (
          <Check
            question={check.check}
            heading={(beats.find((b) => b.id === check.check.teaches) as Teach).heading}
            onRight={() => setSolved((s) => ({ ...s, [check.id]: true }))}
            onReread={() => move(beats.findIndex((b) => b.id === check.check.teaches), i)}
          />
        ) : teach?.figure ? (
          <FigureView figure={teach.figure} onDone={() => solve(teach.id)} />
        ) : undefined
      }
      steps={
        <>
          {i > 0 && (
            <button className="prev" onClick={() => move(i - 1)} aria-label="Back">
              <Icon name="arrow" turn={Math.PI} />
            </button>
          )}
          <button className="go" data-ready={ready} onClick={next}>
            {question !== undefined ? "Back to the question" : beat ? "Next" : "Finish"} <Icon name="arrow" />
          </button>
        </>
      }
    />
  );
}
