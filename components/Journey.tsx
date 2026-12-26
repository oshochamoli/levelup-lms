"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LEVELS, type Course, type Entry } from "@/lib/types";
import { useProgress } from "@/lib/progress";
import { whyNext } from "@/lib/plan";
import { go } from "@/lib/nav";
import { ribbon } from "@/lib/ribbon";
import { Field, Icon } from "./ui";
import { Goal, Search, Top } from "./Top";

export function Journey({ course, entries, next }: { course: Course; entries: Entry[]; next?: Entry }) {
  const p = useProgress();
  const [hard, setHard] = useState(false);
  const slab = useRef<HTMLLIElement>(null);
  const place = next?.id ?? "end";

  // Arrive looking at the current entry, wherever it is on the path.
  useLayoutEffect(() => {
    const r = slab.current!.getBoundingClientRect();
    const top = r.top + window.scrollY - Math.max(24, (window.innerHeight - r.height) / 2);
    window.scrollTo(0, top < 160 ? 0 : top);
  }, [place]);
  useEffect(() => slab.current?.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true }), [place]);

  const show = (e: Entry) => !hard || e.kind === "hard-skill" || e === next;
  let n = 0;
  const numbered = entries.map((e) => ({ e, n: ++n }));

  return (
    <>
      <Top lab={course.lab.role === p.role}>
        <div>
          <Goal course={course} />
          <Search entries={entries} />
        </div>
      </Top>
      <main className="journey">
        <h1 className="hidden">Your journey</h1>
        <label className="filter">
          <input type="checkbox" checked={hard} onChange={(e) => setHard(e.target.checked)} />
          <span>Hard skills only</span>
        </label>
        {LEVELS.map((level) => {
          const list = numbered.filter(({ e }) => e.level === level && show(e));
          if (!list.length) return null;
          return (
            <section key={level} className={`chapter ${level}`}>
              <h2>{level}</h2>
              <ol>
                {list.map(({ e, n }) =>
                  e === next ? (
                    <Slab key={e.id} ref={slab} place={place}>
                      <h3 tabIndex={-1}>{e.title}</h3>
                      <p className="promise">{e.lesson!.promise}</p>
                      <button className="go" onClick={() => go(`/lesson/${e.id}`, slab.current)}>
                        {p.at[e.id] ? "Continue" : "Start"} <Icon name="arrow" />
                      </button>
                      <p className="why">{whyNext(e, entries, p.done)}</p>
                    </Slab>
                  ) : (
                    <Line key={e.id} entry={e} n={n} done={!!p.done[e.id]} />
                  ),
                )}
              </ol>
            </section>
          );
        })}
        {!next && (
          <section className="chapter advanced end">
            <ol>
              <Slab ref={slab} place={place}>
                <h3 tabIndex={-1}>You finished every lesson here</h3>
                <p className="promise">More are being written. Until then, keep what you learned fresh.</p>
                <button className="go" onClick={() => go("/practice", slab.current)}>
                  Practise <Icon name="arrow" />
                </button>
              </Slab>
            </ol>
          </section>
        )}
      </main>
    </>
  );
}

function Line({ entry: e, n, done }: { entry: Entry; n: number; done: boolean }) {
  const state = done ? "done" : e.lesson ? "open" : "coming";
  const name = (
    <>
      <span className="title">{e.title}</span>
      {e.kind === "hard-skill" && <small>Hard skill</small>}
      {state === "coming" && <small>Coming</small>}
      {done && <span className="hidden">Finished</span>}
    </>
  );
  return (
    <li className="line" data-state={state}>
      <span className="stop" aria-hidden="true">{done ? <Icon name="check" /> : n}</span>
      {e.lesson ? <button onClick={(ev) => go(`/lesson/${e.id}`, ev.currentTarget.parentElement)}>{name}</button> : <p>{name}</p>}
    </li>
  );
}

/** The current entry. The ribbon hangs from it, and pulling the ribbon opens the lesson too. */
function Slab({ children, place, ref }: { children: React.ReactNode; place: string; ref: React.RefObject<HTMLLIElement | null> }) {
  const start = useRef<{ y: number; x: number } | null>(null);
  const open = () => ref.current?.querySelector<HTMLButtonElement>(".go")?.click();
  const pull = (e: React.PointerEvent) => {
    if (!start.current) return 0;
    const box = e.currentTarget.getBoundingClientRect();
    const dy = Math.max(-20, e.clientY - start.current.y), dx = e.clientX - start.current.x;
    ribbon()?.pull({ x: box.left + window.scrollX + box.width / 2 + dx, y: box.bottom + window.scrollY + dy });
    return dy;
  };
  const drop = (e: React.PointerEvent, cancelled = false) => {
    if (!start.current) return;
    const dy = e.clientY - start.current.y, still = Math.hypot(dy, e.clientX - start.current.x) < 6;
    start.current = null;
    ribbon()?.pull(null);
    if (!cancelled && (still || dy > 60)) open();
  };
  return (
    <li className="slab" ref={ref} data-field>
      <Field />
      <div className="inner">{children}</div>
      <div
        className="hang"
        aria-hidden="true"
        data-ribbon="hang"
        data-ribbon-place={place}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={pull}
        onPointerUp={drop}
        onPointerCancel={(e) => drop(e, true)}
      />
    </li>
  );
}
