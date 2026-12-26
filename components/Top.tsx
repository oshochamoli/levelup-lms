"use client";
import { useEffect, useRef, useState } from "react";
import { go, usePath } from "@/lib/nav";
import { startOver, update, useProgress } from "@/lib/progress";
import { LEVELS, isCheck, type Course, type Entry } from "@/lib/types";
import { Icon } from "./ui";

export function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  const path = usePath();
  return (
    <a
      href={to}
      aria-current={path === to ? "page" : undefined}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        go(to, document.querySelector("[data-field]"));
      }}
    >
      {children}
    </a>
  );
}

export function Top({ lab, children }: { lab: boolean; children?: React.ReactNode }) {
  return (
    <header className="top">
      <nav aria-label="Main">
        <NavLink to="/">Journey</NavLink>
        <NavLink to="/practice">Practice</NavLink>
        {lab && <NavLink to="/lab">Lab</NavLink>}
      </nav>
      {children}
    </header>
  );
}

type Handle = React.RefObject<HTMLDialogElement | null>;

/** The browser's own dialog: it traps focus, closes on Escape and hands focus back. */
function Dialog({ ref, name, className, onClose, children }: { ref: Handle; name: string; className: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <dialog ref={ref} className={className} aria-label={name} onClose={onClose} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <div className="sheet">{children}</div>
    </dialog>
  );
}

export function Search({ entries }: { entries: Entry[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).matches("input");
      if ((e.key === "/" && !typing) || (e.key === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        if (!dialog.current?.open) dialog.current?.showModal();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const want = q.trim().toLowerCase();
  const hits = want
    ? entries.flatMap((e) => {
        if (`${e.title} ${e.summary}`.toLowerCase().includes(want)) return [{ e, line: e.summary }];
        const beat = e.lesson?.beats.find((b) => !isCheck(b) && `${b.heading} ${b.text}`.toLowerCase().includes(want));
        return beat && !isCheck(beat) ? [{ e, line: beat.heading }] : [];
      })
    : [];

  return (
    <>
      <button className="quiet" onClick={() => dialog.current?.showModal()} aria-label="Search">
        <Icon name="search" />
      </button>
      <Dialog ref={dialog} className="search" name="Search" onClose={() => setQ("")}>
          <input autoFocus type="search" placeholder="What do you want to find?" aria-label="Search the guide" value={q} onChange={(e) => setQ(e.target.value)} />
          <ul>
            {hits.map(({ e, line }) => (
              <li key={e.id}>
                {e.lesson ? (
                  <button onClick={() => { dialog.current?.close(); go(`/lesson/${e.id}`, document.querySelector("[data-field]")); }}>
                    <b>{e.title}</b> <span>{line}</span>
                  </button>
                ) : (
                  <p><b>{e.title}</b> <span>Coming</span></p>
                )}
              </li>
            ))}
          </ul>
          <p className="none" role="status">{want && !hits.length ? `Nothing about “${q.trim()}” yet.` : ""}</p>
      </Dialog>
    </>
  );
}

export function Goal({ course }: { course: Course }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const p = useProgress();
  const [sure, setSure] = useState(false);
  const role = course.roles.find((r) => r.id === p.role);
  return (
    <>
      <button className="quiet" onClick={() => dialog.current?.showModal()} aria-label={`Change goal or level. Now: ${role?.name}, ${p.level}`}>
        {role?.name}
      </button>
      <Dialog ref={dialog} className="goal" name="Goal and level" onClose={() => setSure(false)}>
          <fieldset>
            <legend>I want to become a</legend>
            {course.roles.map((r) => (
              <label key={r.id}>
                <input type="radio" name="role" checked={r.id === p.role} onChange={() => update({ role: r.id })} />
                <span>{r.name}</span>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Starting as</legend>
            {LEVELS.map((l) => (
              <label key={l}>
                <input type="radio" name="level" checked={l === p.level} onChange={() => update({ level: l })} />
                <span>{l}</span>
              </label>
            ))}
          </fieldset>
          <footer>
            <button className="go" onClick={() => dialog.current?.close()}>Done</button>
            {sure ? (
              <button className="link" onClick={() => { dialog.current?.close(); startOver(); }}>Yes, erase all my progress</button>
            ) : (
              <button className="link" onClick={() => setSure(true)}>Start over</button>
            )}
          </footer>
      </Dialog>
    </>
  );
}
