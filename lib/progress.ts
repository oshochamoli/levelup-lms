"use client";
import { useSyncExternalStore } from "react";
import type { Level, RoleId } from "./types";

export type Progress = {
  role?: RoleId;
  level?: Level;
  /** Finished lessons, by entry id. */
  done: Record<string, number>;
  /** Where an unfinished lesson was left. */
  at: Record<string, number>;
  /** Last practice answer per question. */
  practice: Record<string, { day: string; right: boolean }>;
  lab: number;
};

const KEY = "field-guide";
const EMPTY: Progress = { done: {}, at: {}, practice: {}, lab: 0 };
const subs = new Set<() => void>();
let state: Progress | null = null;

function read(): Progress {
  if (state) return state;
  try {
    state = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") } as Progress;
  } catch {
    state = EMPTY;
  }
  return state;
}

export function update(change: Partial<Progress> | ((p: Progress) => Partial<Progress>)) {
  const p = read();
  state = { ...p, ...(typeof change === "function" ? change(p) : change) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private windows can refuse storage. The session still works, it is just not kept.
  }
  subs.forEach((f) => f());
}

export function startOver() {
  update({ ...EMPTY, role: undefined, level: undefined });
}

function subscribe(f: () => void) {
  const other = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = null;
    f();
  };
  subs.add(f);
  window.addEventListener("storage", other);
  return () => {
    subs.delete(f);
    window.removeEventListener("storage", other);
  };
}
export const useProgress = () => useSyncExternalStore(subscribe, read, () => EMPTY);
