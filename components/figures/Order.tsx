"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import type { OrderFigure } from "@/lib/types";
import { isCalm, tick } from "@/lib/motion";
import { ribbon } from "@/lib/ribbon";
import { Icon, Note } from "../ui";
import type { ToyProps } from ".";

/** The same mix every time, with no two neighbours already right. */
const mixes: Record<number, number[]> = { 2: [1, 0], 3: [2, 1, 0], 4: [2, 0, 3, 1], 5: [3, 1, 4, 2, 0], 6: [3, 0, 4, 1, 5, 2] };
const mix = (n: number) => mixes[n] ?? Array.from({ length: n }, (_, i) => n - 1 - i);

/** Neighbours in the right order hold together and move as one block. */
function blocksOf(order: number[]) {
  const blocks: number[][] = [];
  for (const v of order) {
    const last = blocks.at(-1);
    if (last && last.at(-1) === v - 1) last.push(v);
    else blocks.push([v]);
  }
  return blocks;
}

type Held = { block: number[]; dy: number };

export function Order({ figure, onDone }: ToyProps<OrderFigure>) {
  const { items, prompt, why } = figure;
  const [order, setOrder] = useState(() => mix(items.length));
  const [heights, setHeights] = useState<number[]>([]);
  const [held, setHeld] = useState<Held>();
  const [picked, setPicked] = useState<number>();
  const list = useRef<HTMLOListElement>(null);
  /** The order before the current move, to tell whether it joined something. */
  const before = useRef(order);
  const press = useRef<{ y: number; top: number; moved: boolean; v: number } | null>(null);

  const blocks = blocksOf(order);
  const done = blocks.length === 1 && !held;
  const blockOf = (v: number) => blocks.find((b) => b.includes(v))!;
  const tall = (b: number[]) => b.reduce((sum, v) => sum + (heights[v] ?? 0), 0);
  const gap = 12;

  useLayoutEffect(() => {
    const el = list.current!;
    const read = () => setHeights(items.map((_, v) => (el.querySelector(`[data-v="${v}"]`) as HTMLElement).offsetHeight));
    read();
    const o = new ResizeObserver(read);
    o.observe(el);
    return () => o.disconnect();
  }, [items]);

  // Where every strip belongs right now. A held block floats, and the others make room.
  const top: number[] = [];
  let y = 0;
  const holding = held && ((v: number) => held.block.includes(v));
  const drawn = held ? order.reduce<number[][]>((all, v) => {
    const last = all.at(-1);
    if (last && holding!(last[0]) === holding!(v) && last.at(-1) === v - 1) last.push(v);
    else all.push([v]);
    return all;
  }, []) : blocks;
  for (const b of drawn) {
    for (const v of b) {
      top[v] = y;
      y += heights[v] ?? 0;
    }
    y += gap;
  }
  const full = heights.reduce((a, b) => a + b, 0) + gap * (items.length - 1);

  const settle = (to: number[]) => {
    if (blocksOf(to).length < blocksOf(before.current).length) {
      tick();
      ribbon()?.pluck(0.35);
    }
    before.current = to;
    setOrder(to);
    if (blocksOf(to).length === 1) {
      setPicked(undefined);
      onDone();
    }
  };

  /** Put a block among the others, never inside another block. */
  const place = (block: number[], at: number) => {
    const rest = blocksOf(order.filter((v) => !block.includes(v)));
    rest.splice(at, 0, block);
    return rest.flat();
  };
  const step = (v: number, by: number) => {
    const b = blockOf(v), i = blocks.indexOf(b) + by;
    if (!done && i >= 0 && i < blocks.length) settle([...blocks.filter((x) => x !== b).toSpliced(i, 0, b)].flat());
  };

  const move = (e: React.PointerEvent) => {
    const p = press.current;
    if (!p) return;
    const dy = e.clientY - p.y;
    if (!p.moved && Math.abs(dy) < 5) return;
    p.moved = true;
    const block = held?.block ?? blockOf(p.v);
    setPicked(undefined);
    setHeld({ block, dy: p.top + dy });
    const lead = p.top + dy;
    let sum = 0, at = 0;
    for (const b of blocksOf(order.filter((v) => !block.includes(v)))) {
      if (lead > sum + tall(b) / 2) at++;
      sum += tall(b) + gap;
    }
    const to = place(block, at);
    if (to.join() !== order.join()) {
      tick();
      setOrder(to);
    }
  };
  const drop = () => {
    const p = press.current;
    press.current = null;
    if (!p) return;
    if (p.moved) {
      setHeld(undefined);
      settle(order);
    } else if (!done) tap(p.v);
  };
  const tap = (v: number) => {
    const target = blockOf(v);
    if (picked === undefined || target.includes(picked)) return setPicked(picked === undefined ? v : undefined);
    const b = blockOf(picked);
    step(picked, blocks.indexOf(target) - blocks.indexOf(b));
    setPicked(undefined);
  };

  return (
    <div className="toy order" data-done={done}>
      <p className="prompt">{prompt}</p>
      <ol className="strips" ref={list} style={{ height: full }}>
        {order.map((v, i) => (
          <Strip key={v} v={v} y={held?.block.includes(v) ? held.dy + (top[v] - top[held.block[0]]) : (top[v] ?? 0)} held={!!held?.block.includes(v)} ready={heights.length > 0}
            joined={{ up: drawn.some((b) => b.indexOf(v) > 0), down: drawn.some((b) => b.includes(v) && b.at(-1) !== v) }}
            picked={picked !== undefined && blockOf(picked).includes(v)}>
            <button
              aria-disabled={done}
              aria-label={`${items[v]}. Place ${i + 1} of ${order.length}. Move it with the up and down arrows.`}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" || e.key === "ArrowDown") step(v, e.key === "ArrowUp" ? -1 : 1);
                else if ((e.key === "Enter" || e.key === " ") && !done) tap(v);
                else return;
                e.preventDefault();
              }}
              onPointerDown={(e) => {
                if (done || e.button) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                press.current = { y: e.clientY, top: top[blockOf(v)[0]], moved: false, v };
              }}
              onPointerMove={move}
              onPointerUp={drop}
              onPointerCancel={() => { press.current = null; setHeld(undefined); settle(order); }}
            >
              <span>{items[v]}</span>
              {!done && <Icon name="grip" />}
            </button>
          </Strip>
        ))}
      </ol>
      <div className="foot"><Note tone="yes">{done ? why : picked !== undefined ? "Now tap where it goes." : undefined}</Note></div>
    </div>
  );
}

function Strip({ v, y, held, ready, joined, picked, children }: { v: number; y: number; held: boolean; ready: boolean; joined: { up: boolean; down: boolean }; picked: boolean; children: React.ReactNode }) {
  const at = useMotionValue(y);
  const placed = useRef(false);
  useEffect(() => {
    if (!ready) return;
    if (held || !placed.current || isCalm()) at.jump(y);
    else animate(at, y, { type: "spring", stiffness: 480, damping: 30 });
    placed.current = true;
  }, [y, held, ready, at]);
  return (
    <motion.li className="strip" data-v={v} data-held={held} data-picked={picked} data-up={joined.up} data-down={joined.down} style={{ y: at, zIndex: held ? 3 : 1 }} animate={{ scale: held ? 1.035 : 1, rotate: held ? -1.2 : 0 }}>
      {children}
    </motion.li>
  );
}
