"use client";
import { useEffect, useRef } from "react";
import type { Level } from "@/lib/types";
import { Field, Icon } from "./ui";

type Props = {
  level: Level;
  /** 0 to 1. The ribbon's length. */
  progress: number;
  spoken: string;
  /** Changes when the learner moves, so the new part can arrive and take focus. */
  part: string;
  back?: boolean;
  /** No toy on this part: the words take the whole field. */
  full?: boolean;
  words: React.ReactNode;
  stage?: React.ReactNode;
  /** Like stage, but it stays put between parts. The lab builds one thing on it. */
  bench?: React.ReactNode;
  steps: React.ReactNode;
  onClose: () => void;
  onNext?: () => void;
  onBack?: () => void;
};

/** The full-screen frame for a lesson, a practice set and the lab. */
export function Shell({ level, progress, spoken, part, back, full, words, stage, bench, steps, onClose, onNext, onBack }: Props) {
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    box.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [part]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).matches("input, [role=slider]")) return;
      if (e.key === "ArrowRight") onNext?.();
      else if (e.key === "ArrowLeft") onBack?.();
      else if (e.key === "Escape") onClose();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <div className={`shell ${level}`} data-full={full} data-field>
      <Field className="ground" />
      <div className="paper" aria-hidden="true" />
      <header className="bar">
        <div className="track" role="progressbar" aria-label="Progress" aria-valuenow={Math.round(progress * 100)} aria-valuetext={spoken}>
          <div data-ribbon="lie" data-ribbon-place="bar" style={{ width: `${progress * 100}%` }} />
        </div>
        <button className="close" onClick={onClose} aria-label="Close">
          <Icon name="close" />
        </button>
      </header>
      <main ref={box} data-back={back}>
        <section className="words" key={`w${part}`}>{words}</section>
        {stage && <section className="stage" key={`s${part}`} aria-label="Figure">{stage}</section>}
        {bench && <section className="stage" aria-label="What you are building">{bench}</section>}
        <div className="steps">{steps}</div>
      </main>
    </div>
  );
}
