"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import type { ComposeFigure } from "@/lib/types";
import { isCalm, tick, toss } from "@/lib/motion";
import { Note } from "../ui";
import type { ToyProps } from ".";

/** A sentence with gaps. Weak pieces sit crooked; the right one lies flat and holds. */
export function Compose({ figure, onDone }: ToyProps<ComposeFigure>) {
  const { slots, template, prompt } = figure;
  const [chosen, setChosen] = useState<Record<string, number>>({});
  const [active, setActive] = useState(slots[0].id);
  const [last, setLast] = useState<{ slot: string; option: number }>();
  const [over, setOver] = useState(false);
  const gaps = useRef<Record<string, HTMLButtonElement | null>>({});
  const dragged = useRef(false);

  const good = (id: string, c = chosen) => c[id] !== undefined && slots.find((s) => s.id === id)!.options[c[id]].good;
  const done = slots.every((s) => good(s.id));
  const slot = slots.find((s) => s.id === active)!;

  const choose = (option: number) => {
    const c = { ...chosen, [active]: option };
    setChosen(c);
    setLast({ slot: active, option });
    setOver(false);
    tick();
    if (slots.every((s) => good(s.id, c))) onDone();
    else if (slot.options[option].good) setActive(slots.find((s) => !good(s.id, c))!.id);
  };
  // The option just used is gone, so give its focus to the next choice, or to the finished gap.
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (last && document.activeElement === document.body) (box.current?.querySelector("button") ?? gaps.current[last.slot])?.focus({ preventScroll: true });
    // A longer sentence pushes the choices down. Keep them clear of the bar at the bottom.
    if (last) box.current?.scrollIntoView({ block: "nearest", behavior: isCalm() ? "auto" : "smooth" });
  }, [last]);
  const near = (x: number, y: number) => {
    const r = gaps.current[active]!.getBoundingClientRect();
    return x > r.left - 40 && x < r.right + 40 && y > r.top - 50 && y < r.bottom + 50;
  };

  const said = last && slots.find((s) => s.id === last.slot)!.options[last.option];
  return (
    <div className="toy compose" data-done={done}>
      <p className="prompt">{prompt}</p>
      <p className="sentence">
        {template.split(/(\{[^}]+\}[.,;:!?"”]*)/).map((part, k) => {
          const s = slots.find((x) => part.startsWith(`{${x.id}}`));
          if (!s) return <Fragment key={k}>{part}</Fragment>;
          const c = chosen[s.id];
          const fits = good(s.id);
          return (
            <span key={k} className="keep">
            <button
              ref={(el) => { gaps.current[s.id] = el; }}
              className="gap"
              data-active={active === s.id && !done}
              data-over={over && active === s.id}
              data-filled={c !== undefined}
              onClick={() => !done && setActive(s.id)}
              aria-label={c === undefined ? "Empty gap" : `${s.options[c].text}. ${fits ? "Fits" : "Could be better"}`}
            >
              {c !== undefined && (
                <motion.span key={c} className="piece" data-good={fits} initial={{ y: 60, scale: 0.8, rotate: 6 }} animate={{ y: 0, scale: 1, rotate: fits ? 0 : -2.5 }} transition={{ type: "spring", stiffness: 420, damping: fits ? 24 : 9 }}>
                  {s.options[c].text}
                </motion.span>
              )}
            </button>
            {part.slice(s.id.length + 2)}
            </span>
          );
        })}
      </p>
      <div className="options" ref={box}>
        {!done &&
          slot.options.map((o, i) =>
            chosen[slot.id] === i ? null : (
              <motion.button
                key={`${slot.id}${i}`}
                className="option"
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ ...toss, delay: i * 0.04 }}
                drag
                dragSnapToOrigin
                dragMomentum={false}
                whileDrag={{ scale: 1.05, rotate: -2, zIndex: 5, boxShadow: "0 22px 36px rgb(14 17 22 / .3)" }}
                onDragStart={() => { dragged.current = true; }}
                onDrag={(_, p) => setOver(near(p.point.x - window.scrollX, p.point.y - window.scrollY))}
                onDragEnd={(_, p) => {
                  setTimeout(() => (dragged.current = false));
                  // A tap that slipped a little is still a tap.
                  if (Math.hypot(p.offset.x, p.offset.y) < 14 || near(p.point.x - window.scrollX, p.point.y - window.scrollY)) choose(i);
                  setOver(false);
                }}
                onClick={() => !dragged.current && choose(i)}
              >
                {o.text}
              </motion.button>
            ),
          )}
      </div>
      <div className="foot"><Note tone={said ? (said.good ? "yes" : "no") : undefined}>{said?.note}</Note></div>
    </div>
  );
}
