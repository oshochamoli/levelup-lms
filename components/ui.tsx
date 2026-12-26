"use client";
import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { takeOrigin } from "@/lib/nav";
import { isCalm } from "@/lib/motion";

/** What the figure says back. Always in the same place, one sentence at a time. */
export function Note({ children, tone }: { children?: string; tone?: "no" | "yes" }) {
  return (
    <p className="note" aria-live="polite" data-tone={tone}>
      {children && <span key={children}>{children}</span>}
    </p>
  );
}

/** A colour field that grows out of the one the learner just left. */
export function Field({ className = "" }: { className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const origin = useRef<ReturnType<typeof takeOrigin> | undefined>(undefined);
  useLayoutEffect(() => {
    if (origin.current === undefined) origin.current = takeOrigin();
    const from = origin.current, node = el.current!;
    if (!from) return;
    if (isCalm()) {
      node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
      return;
    }
    const to = node.getBoundingClientRect();
    node.animate(
      [
        { transform: `translate(${from.x - to.left}px, ${from.y - to.top}px) scale(${from.w / to.width}, ${from.h / to.height})`, zIndex: 3 },
        { transform: "none", zIndex: 3 },
      ],
      { duration: 560, easing: "cubic-bezier(.3,1.15,.4,1)" },
    );
  }, []);
  return <div ref={el} className={`field ${className}`} aria-hidden="true" />;
}

export function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, set] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current!;
    const read = () => set((s) => (s.w === el.clientWidth && s.h === el.clientHeight ? s : { w: el.clientWidth, h: el.clientHeight }));
    read();
    const o = new ResizeObserver(read);
    o.observe(el);
    return () => o.disconnect();
  }, [ref]);
  return size;
}

const paths = {
  arrow: "M4 12h15M13 5.5 19.5 12 13 18.5",
  check: "M4.5 12.8 10 18.2 19.5 6.5",
  close: "M5.5 5.5l13 13M18.5 5.5l-13 13",
  again: "M19 12a7 7 0 1 1-2.2-5.1M19.5 3.8v4.4h-4.4",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20 20",
  grip: "M6 9h12M6 15h12",
  plug: "M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0ZM12 17v4",
};
export function Icon({ name, turn = 0 }: { name: keyof typeof paths; turn?: number }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" style={turn ? { rotate: `${turn}rad` } : undefined}>
      <path d={paths[name]} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
