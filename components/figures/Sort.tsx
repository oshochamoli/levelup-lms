"use client";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import type { SortFigure } from "@/lib/types";
import { isCalm, snap, tick, toss } from "@/lib/motion";
import { Note } from "../ui";
import type { ToyProps } from ".";

/** A small pile of cards and somewhere to throw them. */
export function Sort({ figure, onDone }: ToyProps<SortFigure>) {
  const { items, buckets, prompt } = figure;
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [over, setOver] = useState<string>();
  const [say, setSay] = useState<{ text: string; tone: "yes" | "no" }>();
  const busy = useRef(false);
  const card = useRef<HTMLDivElement>(null);
  const bins = useRef<Record<string, HTMLButtonElement | null>>({});
  const x = useMotionValue(0), y = useMotionValue(0), scale = useMotionValue(1);
  const rotate = useTransform(x, [-260, 260], [-16, 16]);
  const item = items[at];

  useEffect(() => {
    if (isCalm()) return;
    const a = animate(y, [0, -16, 0], { duration: 0.5, delay: 0.7 });
    return () => a.stop();
  }, [y]);

  const home = () => {
    animate(x, 0, toss);
    animate(y, 0, toss);
    animate(scale, 1, toss);
  };

  const put = (id: string) => {
    if (!item || busy.current || wrong.includes(id)) return;
    busy.current = true;
    setOver(undefined);
    const c = card.current!.getBoundingClientRect(), b = bins.current[id]!.getBoundingClientRect();
    const right = item.bucket === id;
    const go = { duration: isCalm() ? 0.01 : 0.26, ease: [0.4, 0, 0.6, 1] as const };
    animate(x, x.get() + b.left + b.width / 2 - (c.left + c.width / 2), go);
    animate(scale, right ? 0.3 : 0.7, go);
    animate(y, y.get() + b.top + b.height / 2 - (c.top + c.height / 2), {
      ...go,
      onComplete: () => {
        busy.current = false;
        tick();
        if (right) {
          x.jump(0);
          y.jump(0);
          scale.jump(1);
          setAt(at + 1);
          setWrong([]);
          setSay({ text: item.why, tone: "yes" });
          if (at + 1 === items.length) onDone();
        } else {
          setWrong([...wrong, id]);
          setSay({ text: "It does not belong there.", tone: "no" });
          home();
        }
      },
    });
  };

  /** The bin the pointer is in, or the nearest one if it only just missed. */
  const under = (px: number, py: number) => {
    const [near] = buckets
      .map((b) => {
        const r = bins.current[b.id]!.getBoundingClientRect();
        return { id: b.id, dx: Math.max(r.left - px, px - r.right, 0), dy: Math.max(r.top - py, py - r.bottom, 0), below: py > r.bottom };
      })
      .filter((m) => m.dx < 10 && m.dy < (m.below ? 60 : 10))
      .sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy));
    return near?.id;
  };

  return (
    <div className="toy sort" data-done={!item}>
      <p className="prompt">{prompt}</p>
      <div className="deck">
        {items.slice(at + 1, at + 3).map((_, k) => (
          <motion.div key={at + 1 + k} className="card under" initial={false} animate={{ rotate: k ? -5 : 4, y: k ? 12 : 6 }} style={{ zIndex: -k }} aria-hidden="true" />
        ))}
        {item && (
          <motion.div
            ref={card}
            className="card"
            style={{ x, y, scale, rotate }}
            drag
            dragMomentum={false}
            whileDrag={{ boxShadow: "0 26px 40px rgb(14 17 22 / .28)" }}
            onDrag={(e, i) => !busy.current && setOver(under(i.point.x - window.scrollX, i.point.y - window.scrollY))}
            onDragEnd={(e, i) => {
              const px = i.point.x - window.scrollX, py = i.point.y - window.scrollY;
              const to = under(px, py) ?? under(px + i.velocity.x * 0.2, py + i.velocity.y * 0.2);
              if (to && !wrong.includes(to)) return put(to);
              setOver(undefined);
              home();
            }}
          >
            <motion.span key={at} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={snap}>
              {item.label}
            </motion.span>
          </motion.div>
        )}
      </div>
      <div className="bins" data-n={buckets.length}>
        {buckets.map((b, k) => {
          const held = items.slice(0, at).filter((i) => i.bucket === b.id);
          return (
            <motion.button
              key={b.id}
              ref={(el) => { bins.current[b.id] = el; }}
              className="bin"
              style={{ "--i": k } as React.CSSProperties}
              data-over={over === b.id}
              aria-disabled={wrong.includes(b.id) || !item}
              onClick={() => put(b.id)}
              animate={wrong.at(-1) === b.id ? { x: [0, -9, 8, -5, 3, 0] } : { x: 0, scale: over === b.id ? 1.04 : 1 }}
              transition={{ duration: 0.35 }}
              aria-label={item ? `Put “${item.label}” in ${b.label}` : b.label}
            >
              <b>{b.label}</b>
              <span className="held">
                {held.map((h, k) => (
                  <motion.span key={h.label} className="chip" initial={{ scale: 1.5, y: -22, rotate: 0 }} animate={{ scale: 1, y: 0, rotate: [-2.5, 2, -1][k % 3] }} transition={{ type: "spring", stiffness: 480, damping: 17 }}>
                    <span>{h.label}</span>
                  </motion.span>
                ))}
              </span>
            </motion.button>
          );
        })}
      </div>
      <div className="foot"><Note tone={say?.tone}>{say?.text}</Note></div>
    </div>
  );
}
