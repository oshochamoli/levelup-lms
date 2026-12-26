"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { Ribbon, ribbon, setRibbon } from "@/lib/ribbon";
import { scrollAtDeparture } from "@/lib/nav";

/** Draws the ribbon above every screen. `screen` changes when the learner moves to another one. */
export function RibbonLayer({ screen }: { screen: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const before = useRef(screen);

  useLayoutEffect(() => {
    const r = new Ribbon(svg.current!);
    setRibbon(r);
    let px = 0, py = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") r.brush(e.pageX, e.pageY, e.pageX - px, e.pageY - py);
      px = e.pageX;
      py = e.pageY;
    };
    const seen = new MutationObserver(r.wake);
    seen.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["style", "data-ribbon-place"] });
    const size = new ResizeObserver(r.wake);
    size.observe(document.body);
    window.addEventListener("resize", r.wake);
    window.addEventListener("pointermove", move, { passive: true });
    r.wake();
    return () => {
      r.stop();
      setRibbon(null);
      seen.disconnect();
      size.disconnect();
      window.removeEventListener("resize", r.wake);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  // Runs after the new screen has set its own scroll position.
  useEffect(() => {
    if (before.current === screen) return;
    before.current = screen;
    ribbon()?.shift(window.scrollY - scrollAtDeparture());
    ribbon()?.wake();
  }, [screen]);

  return (
    <svg ref={svg} className="ribbon" aria-hidden="true">
      <path className="back" strokeWidth=".7" />
      <path className="front" strokeWidth=".7" />
    </svg>
  );
}
