"use client";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import type { FlowFigure } from "@/lib/types";
import { isCalm, tick, toss } from "@/lib/motion";
import { Icon, Note, useSize } from "../ui";
import type { ToyProps } from ".";

type Spot = [number, number];

/** Where the places stand, as fractions of the field. Neighbours in the data stay neighbours here. */
function spots(f: FlowFigure, tall: boolean): Spot[] {
  const n = f.nodes.length;
  if (n === 2) return tall ? [[0.34, 0.12], [0.66, 0.88]] : [[0.2, 0.34], [0.8, 0.66]];
  if (n === 3) {
    const ends = [f.nodes[0].id, f.nodes[2].id];
    const ring = f.steps.some((s) => ends.includes(s.from) && ends.includes(s.to));
    if (ring) return tall ? [[0.26, 0.1], [0.74, 0.42], [0.3, 0.9]] : [[0.2, 0.2], [0.8, 0.34], [0.42, 0.84]];
    return tall ? [[0.3, 0.09], [0.7, 0.5], [0.3, 0.91]] : [[0.17, 0.22], [0.5, 0.74], [0.83, 0.22]];
  }
  return tall ? [[0.26, 0.1], [0.74, 0.3], [0.74, 0.9], [0.26, 0.7]] : [[0.2, 0.18], [0.8, 0.18], [0.8, 0.82], [0.2, 0.82]];
}

export function Flow({ figure, onDone }: ToyProps<FlowFigure>) {
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { w, h } = useSize(box);
  const tall = w < 560;
  const [sent, setSent] = useState(0);
  const [flying, setFlying] = useState(false);
  const [aimed, setAimed] = useState(false);
  const moved = useRef(false);
  const x = useMotionValue(0), y = useMotionValue(0);
  const lean = useTransform(x, [-300, 300], [-14, 14]);

  const { nodes, steps } = figure;
  const step = steps[sent];
  const at = spots(figure, tall);
  const pos = (id: string) => {
    const s = at[nodes.findIndex((n) => n.id === id)];
    // Keep whole labels inside, however long they are.
    const pad = tall ? 72 : 138, edge = tall ? 32 : 66;
    return { x: Math.min(w - pad, Math.max(pad, s[0] * w)), y: Math.min(h - edge, Math.max(edge, s[1] * h)) };
  };
  const from = step && pos(step.from), to = step && pos(step.to);
  // The message waits just outside its sender, already on the way.
  // Side by side there is no room between the places, so it waits next to the line, on the open side.
  const level = !tall && !!from && !!to && Math.abs(to.y - from.y) < 60;
  const rest = !from || !to ? { x: 0, y: 0 }
    : level ? { x: (from.x + to.x) / 2, y: from.y + (from.y < h / 2 ? 110 : -110) }
    : { x: from.x + (to.x - from.x) * 0.36, y: from.y + (to.y - from.y) * 0.4 };
  const angle = from && to ? Math.atan2(to.y - from.y, to.x - from.x) : 0;

  // The first message leans towards its target once, to say which way it wants to go.
  useEffect(() => {
    if (sent || !w || isCalm()) return;
    const opts = { duration: 0.8, delay: 0.7, times: [0, 0.45, 1] };
    const a = animate(x, [0, Math.cos(angle) * 34, 0], opts), b = animate(y, [0, Math.sin(angle) * 34, 0], opts);
    return () => (a.stop(), b.stop());
  }, [sent, w, angle, x, y]);

  const send = () => {
    if (!step || !from || !to || flying) return;
    setFlying(true);
    setAimed(false);
    tick();
    const x0 = x.get(), y0 = y.get(), dx = to.x - rest.x, dy = to.y - rest.y;
    const len = Math.hypot(dx, dy) || 1, bow = Math.min(70, len * 0.22);
    animate(0, 1, {
      duration: isCalm() ? 0.01 : 0.46,
      ease: [0.5, 0, 0.3, 1],
      onUpdate: (t) => {
        const arc = Math.sin(t * Math.PI) * bow;
        x.set(x0 + (dx - x0) * t + (dy / len) * arc);
        y.set(y0 + (dy - y0) * t - (dx / len) * arc);
      },
      onComplete: () => {
        x.set(0);
        y.set(0);
        setFlying(false);
        setSent(sent + 1);
        if (sent + 1 === steps.length) onDone();
      },
    });
  };

  /** Is the message, where it was let go or where it was heading, closer to its target? */
  const towards = (ox: number, oy: number) => {
    const len = Math.hypot(to!.x - rest.x, to!.y - rest.y) || 1;
    return (ox * (to!.x - rest.x) + oy * (to!.y - rest.y)) / len > Math.min(70, len * 0.35);
  };

  const line = (a: { x: number; y: number }, b: { x: number; y: number }, k: number) => {
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1, bow = Math.min(70, len * 0.22) * (0.7 + (k % 3) * 0.3);
    return `M${a.x} ${a.y}Q${(a.x + b.x) / 2 + ((b.y - a.y) / len) * bow} ${(a.y + b.y) / 2 - ((b.x - a.x) / len) * bow} ${b.x} ${b.y}`;
  };

  return (
    <div className="toy flow" data-done={!step}>
      <div className="room" ref={box}>
        {w > 0 && (
          <>
            <svg className="wires" aria-hidden="true">
              {steps.slice(0, sent).map((s, k) => (
                <motion.path key={k} d={line(pos(s.from), pos(s.to), k)} initial={{ pathLength: 0.6 }} animate={{ pathLength: 1 }} transition={{ duration: 0.2 }} />
              ))}
              {from && to && <path className="next" d={line(from, to, 0)} />}
            </svg>
            {nodes.map((n, k) => {
              const p = pos(n.id);
              const target = step?.to === n.id;
              const got = sent > 0 && steps[sent - 1].to === n.id;
              return (
                <div key={n.id} className="place" style={{ left: p.x, top: p.y }}>
                  <motion.div
                    key={got ? `got${sent}` : "still"}
                    className="node"
                    data-target={target}
                    style={{ "--i": k } as React.CSSProperties}
                    initial={got ? { scaleX: 1.22, scaleY: 0.78 } : false}
                    animate={{ scaleX: aimed && target ? 1.1 : 1, scaleY: aimed && target ? 1.1 : 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 12 }}
                  >
                    {n.label}
                  </motion.div>
                </div>
              );
            })}
            {step && (
              <div className="place" style={{ left: rest.x, top: rest.y, zIndex: 3 }}>
                <motion.button
                  ref={button}
                  className="parcel"
                  style={{ x, y, rotate: lean }}
                  drag={!flying}
                  dragMomentum={false}
                  whileTap={{ scale: 1.06 }}
                  onDragStart={() => (moved.current = true)}
                  onDrag={(_, i) => setAimed(towards(i.offset.x, i.offset.y))}
                  onDragEnd={(_, i) => {
                    setTimeout(() => (moved.current = false));
                    // A tap that slipped a little is still a tap.
                    if (Math.hypot(i.offset.x, i.offset.y) < 14 || towards(i.offset.x + i.velocity.x * 0.15, i.offset.y + i.velocity.y * 0.15)) return send();
                    setAimed(false);
                    animate(x, 0, toss);
                    animate(y, 0, toss);
                  }}
                  onClick={() => !moved.current && send()}
                  aria-label={`Send “${step.label}” from ${nodes.find((n) => n.id === step.from)!.label} to ${nodes.find((n) => n.id === step.to)!.label}`}
                >
                  <motion.span key={sent} initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={toss}>
                    {step.label} <Icon name="arrow" turn={angle} />
                  </motion.span>
                </motion.button>
              </div>
            )}
          </>
        )}
      </div>
      <div className="foot">
        <Note>{sent ? steps[sent - 1].note : undefined}</Note>
        {!step && (
          <button className="again" ref={(b) => { if (document.activeElement === document.body) b?.focus({ preventScroll: true }); }} onClick={() => setSent(0)}>
            <Icon name="again" /> Again
          </button>
        )}
      </div>
    </div>
  );
}
