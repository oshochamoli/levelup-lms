"use client";
import { useEffect } from "react";
import { MotionConfig, preloadFeatures } from "motion/react";
import type { Course } from "@/lib/types";
import { usePath } from "@/lib/nav";
import { useProgress } from "@/lib/progress";
import { nextEntry } from "@/lib/plan";
import { RibbonLayer } from "./RibbonLayer";
import { Start } from "./Start";
import { Journey } from "./Journey";
import { Lesson } from "./Lesson";
import { Practice } from "./Practice";
import { LabScreen } from "./Lab";

export function App({ course }: { course: Course }) {
  const path = usePath();
  const p = useProgress();

  useEffect(() => {
    // Dragging and layout code is fetched ahead, so the first touch of the first figure works.
    preloadFeatures();
    window.history.scrollRestoration = "manual";
  }, []);

  if (path === null) return null; // Progress lives in the browser, so there is nothing true to draw before it.

  const [, screen, id] = path.split("/");
  const role = p.role, level = p.level;
  let view, key;

  if (!role || !level) {
    key = "start";
    view = <Start roles={course.roles} />;
  } else {
    const entries = course.entries.filter((e) => e.role === role);
    const next = nextEntry(entries, level, p.done);
    const entry = screen === "lesson" ? course.entries.find((e) => e.id === id && e.lesson) : undefined;
    if (entry) {
      key = entry.id;
      view = <Lesson key={key} entry={entry} />;
    } else if (screen === "practice") {
      key = "practice";
      view = <Practice entries={entries} next={next} lab={course.lab.role === role} />;
    } else if (screen === "lab" && course.lab.role === role) {
      key = "lab";
      view = <LabScreen lab={course.lab} />;
    } else {
      key = "journey";
      view = <Journey course={course} entries={entries} next={next} />;
    }
  }
  return (
    <MotionConfig reducedMotion="user">
      {view}
      <RibbonLayer screen={key} />
    </MotionConfig>
  );
}
