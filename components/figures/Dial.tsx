"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { DialFigure } from "@/lib/types";
import { isCalm, tick } from "@/lib/motion";
import { Note } from "../ui";
import type { ToyProps } from ".";

const SWEEP = 260;

/** A real knob. Turn it and the columns answer at every click. */
export function Dial({ figure, onDone }: ToyProps<DialFigure>) {
  const { stops, outputs, prompt, input } = figure;
  const gap = SWEEP / (stops.length - 1);
  const angle = (i: number) => -SWEEP / 2 + i * gap;
  const [at, setAt] = useState(0);
  const [touched, setTouched] = useState(false);
  const seen = useRef(new Set([0]));
  const turn = useMotionValue(angle(0));
  const grab = useRef<{ last: number; start: number; moved: boolean } | null>(null);
  const knob = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isCalm()) return;
    const a = animate(turn, [angle(0), angle(0) + 26, angle(0)], { duration: 0.8, delay: 0.7 });
    return () => a.stop();
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const land = (i: number, settle = true) => {
    const to = Math.max(0, Math.min(stops.length - 1, i));
    if (settle) animate(turn, angle(to), { type: "spring", stiffness: 420, damping: 20 });
    if (to === at) return;
    setAt(to);
    setTouched(true);
    tick();
    seen.current.add(to);
    if (seen.current.size === stops.length) onDone();
  };

  const bearing = (e: React.PointerEvent) => {
    const r = knob.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };

  const stop = stops[at];
  return (
    <div className="toy dial">
      <p className="prompt">{prompt}</p>
      <div className="columns" data-n={outputs.length}>
        {outputs.map((o, k) => <Column key={o.label} {...o} value={stop.values[k]} whole={stops.every((s) => Number.isInteger(s.values[k]))} />)}
      </div>
      <div className="control">
        <div className="knob-area">
          {stops.map((s, i) => {
            const a = ((angle(i) - 90) * Math.PI) / 180;
            return (
              <button
                key={s.label}
                tabIndex={-1}
                aria-hidden="true"
                className="stop"
                data-on={i === at}
                style={{ left: `${50 + Math.cos(a) * 60}%`, top: `${50 + Math.sin(a) * 60}%` }}
                onClick={() => land(i)}
              />
            );
          })}
          <motion.div
            ref={knob}
            className="knob"
            style={{ rotate: turn }}
            role="slider"
            tabIndex={0}
            aria-label={input}
            aria-valuemin={1}
            aria-valuemax={stops.length}
            aria-valuenow={at + 1}
            aria-valuetext={stop.label}
            onKeyDown={(e) => {
              const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
              const to = by ? at + by : e.key === "Home" ? 0 : e.key === "End" ? stops.length - 1 : e.key === "Enter" || e.key === " " ? (at + 1) % stops.length : undefined;
              if (to === undefined) return;
              e.preventDefault();
              land(to);
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              turn.stop();
              const b = bearing(e);
              grab.current = { last: b, start: b, moved: false };
            }}
            onPointerMove={(e) => {
              const g = grab.current;
              if (!g) return;
              const b = bearing(e);
              const d = ((b - g.last + 540) % 360) - 180;
              g.last = b;
              if (Math.abs(((b - g.start + 540) % 360) - 180) > 4) g.moved = true;
              const lim = SWEEP / 2;
              turn.set(Math.max(-lim - 8, Math.min(lim + 8, turn.get() + d)));
              land(Math.round((turn.get() + lim) / gap), false);
            }}
            onPointerUp={() => {
              const g = grab.current;
              grab.current = null;
              land(g?.moved ? at : (at + 1) % stops.length);
            }}
            onPointerCancel={() => ((grab.current = null), land(at))}
          />
        </div>
        <p className="reading">
          <span>{input}</span>
          <b key={at}>{stop.label}</b>
        </p>
      </div>
      <div className="foot"><Note>{touched ? stop.note : undefined}</Note></div>
    </div>
  );
}

function Column({ label, unit, max, value, whole }: DialFigure["outputs"][number] & { value: number; whole: boolean }) {
  const raw = useMotionValue(value);
  const level = useSpring(raw, { stiffness: 220, damping: 17 });
  const height = useTransform(level, (v) => `${Math.max(0, Math.min(1.04, v / max)) * 100}%`);
  const shown = useTransform(level, (v) => v.toFixed(whole ? 0 : 1).replace(/^-0(?=$|\.0$)/, "0"));
  useEffect(() => {
    if (isCalm()) level.jump(value);
    else raw.set(value);
  }, [value, raw, level]);
  return (
    <div className="column">
      <div className="tube" aria-hidden="true">
        {whole && max <= 12 ? (
          // Few enough to count, so they are things: they drop in and get thrown out.
          <AnimatePresence initial={false}>
            {Array.from({ length: value }, (_, i) => (
              <motion.i
                key={i}
                className="brick"
                style={{ height: `calc(${100 / max}% - 6px)`, bottom: `${(i * 100) / max}%` }}
                initial={{ y: -160, opacity: 0, rotate: i % 2 ? 7 : -7 }}
                animate={{ y: 0, opacity: 1, rotate: 0, transition: { type: "spring", stiffness: 420, damping: 22, delay: Math.min(i, 5) * 0.035 } }}
                exit={{ x: i % 2 ? 130 : -130, y: -50, rotate: i % 2 ? 28 : -28, opacity: 0, transition: { duration: 0.28 } }}
              />
            ))}
          </AnimatePresence>
        ) : (
          <motion.i style={{ height }} />
        )}
      </div>
      <p>
        <motion.b aria-hidden="true">{shown}</motion.b>
        <span className="hidden">{value}</span> <em>{unit}</em>
        <span className="name">{label}</span>
      </p>
    </div>
  );
}
