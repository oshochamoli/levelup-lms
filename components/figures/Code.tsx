"use client";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import type { CodeFigure } from "@/lib/types";
import { isCalm, snap, tick } from "@/lib/motion";
import { Icon, Note, useSize } from "../ui";
import type { ToyProps } from ".";

/** Code with a playhead. Tap it to run the next bit, or scrub back and forth through time. */
export function Code({ figure, onDone }: ToyProps<CodeFigure>) {
  const { lines, steps } = figure;
  const [at, setAt] = useState(0); // 0 is before anything has run
  const rail = useRef<HTMLDivElement>(null);
  const out = useRef<HTMLDivElement>(null);
  const code = useRef<HTMLOListElement>(null);
  const { w } = useSize(rail);
  const unit = (w - 64) / steps.length;
  const x = useMotionValue(0);
  const trail = useTransform(x, (v) => v + 32);
  const grab = useRef<{ x: number; from: number; at: number; moved: boolean } | null>(null);
  const done = useRef(false);

  const land = (i: number, settle = true) => {
    const to = Math.max(0, Math.min(steps.length, i));
    if (settle) animate(x, to * unit, snap);
    if (to === at) return;
    setAt(to);
    tick();
    if (to === steps.length && !done.current) {
      done.current = true;
      onDone();
    }
  };

  useEffect(() => {
    if (grab.current || !w) return;
    x.set(at * unit);
    if (at || isCalm()) return;
    const a = animate(x, [0, 22, 0], { duration: 0.6, delay: 0.7 });
    return () => a.stop();
    // Re-place on resize only; moves are animated in land().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w]);

  useEffect(() => {
    if (out.current) out.current.scrollTop = out.current.scrollHeight;
    // Long code scrolls inside its panel, so the playhead and the note stay in view.
    const list = code.current!, on = list.querySelector<HTMLElement>('[data-on="true"]');
    const top = on ? on.offsetTop - list.clientHeight / 3 : 0;
    list.scrollTo({ top, behavior: isCalm() ? "auto" : "smooth" });
  }, [at]);

  const step = steps[at - 1];
  const printed = steps.slice(0, at).flatMap((s, i) => (s.output === undefined ? [] : [{ i, text: s.output }]));
  const next = () => land(at === steps.length ? 0 : at + 1);

  return (
    <div className="toy code">
      <div className="screen" style={{ "--long": Math.max(38, ...lines.map((l) => l.length + 2)) } as React.CSSProperties}>
        <ol ref={code}>
          {lines.map((l, i) => {
            const indent = l.length - l.trimStart().length;
            return (
              <li key={i} data-on={step?.lines.includes(i + 1)} data-idle={!step} style={{ paddingLeft: `calc(${indent + 2}ch + var(--edge))`, textIndent: "-2ch" }}>
                {l.trimStart() || " "}
              </li>
            );
          })}
        </ol>
        {steps.some((s) => s.output !== undefined) && (
          <div className="output" ref={out} aria-live="polite" aria-label="Output">
            {printed.map((p) => <pre key={p.i} data-new={p.i === at - 1}>{p.text}</pre>)}
          </div>
        )}
      </div>
      <div className="rail" ref={rail}>
        <motion.i style={{ width: trail }} />
        {steps.map((_, i) => <button key={i} tabIndex={-1} aria-hidden="true" style={{ left: 32 + (i + 1) * unit }} data-on={i < at} onClick={() => land(i + 1)} />)}
        <motion.div
          className="head"
          role="slider"
          tabIndex={0}
          aria-label="Step through the lines"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={at}
          aria-valuetext={step ? `Step ${at} of ${steps.length}: ${step.note}` : "Not started"}
          style={{ x }}
          whileTap={{ scale: 0.9 }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") next();
            else if (e.key === "ArrowRight" || e.key === "ArrowUp") land(at + 1);
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") land(at - 1);
            else return;
            e.preventDefault();
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            x.stop();
            grab.current = { x: e.clientX, from: x.get(), at, moved: false };
          }}
          onPointerMove={(e) => {
            const g = grab.current;
            if (!g) return;
            if (Math.abs(e.clientX - g.x) > 5) g.moved = true;
            if (!g.moved) return;
            x.set(Math.max(0, Math.min(w - 64, g.from + e.clientX - g.x)));
            land(Math.round(x.get() / unit), false);
          }}
          onPointerUp={(e) => {
            const g = grab.current;
            grab.current = null;
            // A finger slips a little on most taps. Unless it reached another step or pulled back, it was a tap.
            if (g?.moved && (at !== g.at || e.clientX - g.x < -12)) land(at);
            else next();
          }}
          onPointerCancel={() => ((grab.current = null), land(at))}
        >
          {at === steps.length ? <Icon name="again" /> : <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>}
        </motion.div>
      </div>
      <div className="foot"><Note>{step?.note}</Note></div>
    </div>
  );
}
