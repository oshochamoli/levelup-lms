"use client";
import { useSyncExternalStore } from "react";

/**
 * Moving between screens only swaps what is drawn, so it is instant and the ribbon stays alive.
 * Next keeps its router in step with native pushState calls.
 */
type Box = { x: number; y: number; w: number; h: number };
const subs = new Set<() => void>();
let from: Box | null = null;
let scrollBefore = 0;

export function go(to: string, source?: Element | null) {
  if (to === window.location.pathname) return;
  leaveFrom(source);
  window.history.pushState(null, "", to);
  subs.forEach((f) => f());
}

function leaveFrom(source?: Element | null) {
  const r = source?.getBoundingClientRect();
  from = r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
  scrollBefore = window.scrollY;
}

/** The coloured field the learner just came from, once. The next field grows out of it. */
export function takeOrigin() {
  const f = from;
  from = null;
  return f;
}
export const scrollAtDeparture = () => scrollBefore;

function subscribe(f: () => void) {
  const pop = () => {
    leaveFrom(document.querySelector("[data-field]"));
    f();
  };
  subs.add(f);
  window.addEventListener("popstate", pop);
  return () => {
    subs.delete(f);
    window.removeEventListener("popstate", pop);
  };
}
export const usePath = () => useSyncExternalStore(subscribe, () => window.location.pathname, () => null);
