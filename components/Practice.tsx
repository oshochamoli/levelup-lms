"use client";
import { useState } from "react";
import type { Entry } from "@/lib/types";
import { go } from "@/lib/nav";
import { update, useProgress } from "@/lib/progress";
import { practiceSet, today } from "@/lib/plan";
import { Shell } from "./Shell";
import { Check } from "./Check";
import { Field, Icon } from "./ui";
import { Top } from "./Top";

const field = () => document.querySelector("[data-field]");

export function Practice({ entries, next, lab }: { entries: Entry[]; next?: Entry; lab: boolean }) {
  const p = useProgress();
  // The set is fixed when the screen opens, so answering does not reshuffle it.
  const [{ items, finished }] = useState(() => practiceSet(entries, p, today()));
  const [i, setI] = useState(0);
  const [solved, setSolved] = useState(false);
  const [missed, setMissed] = useState<Record<string, boolean>>({});

  if (!items.length || i >= items.length) {
    const again = items.filter((x) => missed[x.key]);
    const over = finished || items.length > 0;
    return (
      <>
        <Top lab={lab} />
        <main className={`plain ${next?.level ?? "rookie"}`} data-field>
          <Field />
          <div className="inner">
            <h1 tabIndex={-1} ref={(h) => h?.focus()}>
              {!over ? "Nothing to practise yet" : again.length ? "Worth another look" : "That is all for today"}
            </h1>
            {again.length ? (
              <ul className="again">
                {again.map((x) => (
                  <li key={x.key}>
                    <button onClick={() => go(`/lesson/${x.entry.id}#${x.question.teaches}`, field())}>
                      {x.heading} <Icon name="arrow" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{over ? "New questions come back tomorrow." : "Questions only come from lessons you have finished. Finish one and come back."}</p>
            )}
            {(over || next) && (
              <button className="go" onClick={() => go(over ? "/" : `/lesson/${next!.id}`, field())}>
                {over ? "Back to your journey" : next!.title} <Icon name="arrow" />
              </button>
            )}
          </div>
          <div className="hang" data-ribbon="hang" data-ribbon-place="practice" />
        </main>
      </>
    );
  }

  const { key, entry, question, heading } = items[i];
  const move = () => {
    setSolved(false);
    setI(i + 1);
  };
  return (
    <Shell
      level={entry.level}
      progress={(i + 1) / (items.length + 1)}
      spoken={`Question ${i + 1} of ${items.length}`}
      part={key}
      onClose={() => go("/", field())}
      onNext={move}
      words={<h1 tabIndex={-1} className="ask">{question.q}</h1>}
      stage={
        <Check
          question={question}
          heading={heading}
          onFirst={(right) => {
            if (!right) setMissed((m) => ({ ...m, [key]: true }));
            update((s) => ({ practice: { ...s.practice, [key]: { day: today(), right } } }));
          }}
          onRight={() => setSolved(true)}
          onReread={() => go(`/lesson/${entry.id}#${question.teaches}`, field())}
        />
      }
      steps={
        <button className="go" data-ready={solved} onClick={move}>
          {i + 1 < items.length ? "Next" : "Done"} <Icon name="arrow" />
        </button>
      }
    />
  );
}
