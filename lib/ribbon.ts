"use client";
import { isCalm } from "./motion";

/**
 * The yellow ribbon. One strip of cloth, simulated as a chain of points on springs, that lives for
 * as long as the page does. Any screen says where it belongs by rendering an element with
 * data-ribbon="hang" (a bookmark, top to bottom) or data-ribbon="lie" (progress, left to right).
 * When the data-ribbon-place changes, the ribbon flies there.
 *
 * Coordinates are in page space, so on a scrolling page it moves with the content for free.
 */
const N = 30;
const STEP = 1 / 120;
const FRONT = "#FFD21F";
const BACK = "#DFA400";

type Point = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; turn: number; vturn: number; wait: number };

export class Ribbon {
  private pts: Point[] = [];
  private width = 40;
  private wantWidth = 40;
  private place = "";
  private frame = 0;
  private last = 0;
  private left = 0;
  private awake = 0;
  private hold: { x: number; y: number } | null = null;
  private front: SVGPathElement;
  private back: SVGPathElement;

  constructor(private svg: SVGSVGElement) {
    this.back = svg.querySelector(".back")!;
    this.front = svg.querySelector(".front")!;
    this.back.setAttribute("fill", BACK);
    this.back.setAttribute("stroke", BACK);
    this.front.setAttribute("fill", FRONT);
    this.front.setAttribute("stroke", FRONT);
  }

  wake = () => {
    this.awake = 90;
    if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  };

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** The page scrolled under us because the screen changed. Stay where the eye last saw us. */
  shift(dy: number) {
    for (const p of this.pts) p.y += dy;
  }

  /** A ripple from the root to the tip. */
  pluck(power = 1) {
    if (isCalm()) return;
    const n = this.normal();
    this.pts.forEach((p, i) => {
      const bump = Math.exp(-((i - 5) ** 2) / 8) * 900 * power;
      p.vx += n.x * bump;
      p.vy += n.y * bump;
      p.vturn += bump * 0.012;
    });
    this.wake();
  }

  brush(x: number, y: number, dx: number, dy: number) {
    if (!this.pts.length || isCalm()) return;
    let hit = false;
    this.pts.forEach((p, i) => {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d > 46) return;
      hit = true;
      const f = (1 - d / 46) * (i / N) * 9;
      p.vx += Math.max(-60, Math.min(60, dx)) * f;
      p.vy += Math.max(-60, Math.min(60, dy)) * f * 0.4;
    });
    if (hit) this.wake();
  }

  pull(at: { x: number; y: number } | null) {
    this.hold = at;
    this.wake();
  }

  private normal() {
    const a = this.pts[0], b = this.pts[N - 1];
    if (!a) return { x: 0, y: 0 };
    const l = Math.hypot(b.tx - a.tx, b.ty - a.ty) || 1;
    return { x: -(b.ty - a.ty) / l, y: (b.tx - a.tx) / l };
  }

  private aim() {
    const el = document.querySelector<HTMLElement>("[data-ribbon]");
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = r.left + window.scrollX, y = r.top + window.scrollY;
    const hang = el.dataset.ribbon === "hang";
    const [x0, y0, x1, y1] = hang ? [x + r.width / 2, y, x + r.width / 2, y + r.height] : [x, y + r.height / 2, x + r.width, y + r.height / 2];
    this.wantWidth = hang ? r.width : r.height;
    const place = el.dataset.ribbonPlace ?? "";
    const flies = place !== this.place;
    const first = !this.pts.length;
    this.place = place;

    if (first) {
      this.width = this.wantWidth;
      this.pts = Array.from({ length: N }, (_, i) => {
        const t = i / (N - 1);
        const start = hang ? { x: x0, y: y0 - 60 - (y1 - y0) * (1 - t) } : { x: x0 - 80 - (x1 - x0) * (1 - t), y: y0 };
        return { ...start, vx: 0, vy: 0, tx: 0, ty: 0, turn: 0, vturn: 0, wait: 0 };
      });
    }
    const calm = isCalm();
    this.pts.forEach((p, i) => {
      const t = i / (N - 1);
      p.tx = x0 + (x1 - x0) * t;
      p.ty = y0 + (y1 - y0) * t;
      if (this.hold) {
        const pull = t ** 1.4;
        p.tx += (this.hold.x - x1) * pull;
        p.ty += (this.hold.y - y1) * pull;
      }
      if (calm) {
        Object.assign(p, { x: p.tx, y: p.ty, vx: 0, vy: 0, turn: 0, vturn: 0, wait: 0 });
        this.width = this.wantWidth;
      } else if (flies && !first) {
        // Thrown: the root leaves first, the rest follows, and the cloth turns over on the way.
        const far = Math.min(1, Math.hypot(p.tx - p.x, p.ty - p.y) / 500);
        p.wait = i * 0.011 * far;
        p.turn -= Math.PI * 2 * Math.round(far + 0.35);
        p.vx += (Math.sin(t * Math.PI) * 700 + 260) * far;
        p.vy += (hang ? -900 : 500) * Math.sin(t * Math.PI) * far;
      }
    });
    if (flies && calm && !first) this.svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
    if (flies) this.awake = 90;
  }

  private tick = (now: number) => {
    this.aim();
    this.left += Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    while (this.left >= STEP) {
      this.advance();
      this.left -= STEP;
    }
    this.draw();
    const moving = this.hold || this.pts.some((p) => Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.vturn) * 20 > 1.5 || p.wait > 0);
    this.awake = moving ? Math.max(this.awake, 20) : this.awake - 1;
    this.frame = this.awake > 0 ? requestAnimationFrame(this.tick) : 0;
  };

  private advance() {
    const pts = this.pts;
    const off = pts.map((p) => ({ x: p.x - p.tx, y: p.y - p.ty }));
    pts.forEach((p, i) => {
      const t = i / (N - 1);
      if (p.wait > 0) {
        p.wait -= STEP;
        p.vx *= 0.985;
        p.vy *= 0.985;
      } else {
        const k = 230 - 130 * t, c = 2 * (0.78 - 0.4 * t) * Math.sqrt(k);
        const a = off[i - 1] ?? off[i], b = off[i + 1] ?? off[i], link = 420;
        p.vx += (-k * off[i].x - c * p.vx + link * (a.x + b.x - 2 * off[i].x)) * STEP;
        p.vy += (-k * off[i].y - c * p.vy + link * (a.y + b.y - 2 * off[i].y)) * STEP;
        const l = pts[i - 1] ?? p, r = pts[i + 1] ?? p;
        p.vturn += (-70 * p.turn - 11 * p.vturn + 260 * (l.turn + r.turn - 2 * p.turn)) * STEP;
      }
      p.x += p.vx * STEP;
      p.y += p.vy * STEP;
      p.turn += p.vturn * STEP;
    });
    this.width += (this.wantWidth - this.width) * 0.07;
  }

  private draw() {
    const pts = this.pts;
    if (!pts.length) return;
    let front = "", back = "";
    const f = (n: number) => n.toFixed(1);
    const side = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
      let dx = b.x - a.x, dy = b.y - a.y;
      const l = Math.hypot(dx, dy) || 1;
      dx /= l;
      dy /= l;
      const w = (this.width / 2) * Math.cos(p.turn);
      return { lx: p.x - dy * w, ly: p.y + dx * w, rx: p.x + dy * w, ry: p.y - dx * w, dx, dy, up: w >= 0 };
    });
    for (let i = 0; i < N - 1; i++) {
      const a = side[i], b = side[i + 1];
      const d = `M${f(a.lx)} ${f(a.ly)}L${f(b.lx)} ${f(b.ly)}L${f(b.rx)} ${f(b.ry)}L${f(a.rx)} ${f(a.ry)}Z`;
      if (a.up) front += d;
      else back += d;
    }
    // The cut end.
    const e = side[N - 1], p = pts[N - 1], cut = this.width * 0.42;
    const ex = e.dx * cut, ey = e.dy * cut;
    const tail = `M${f(e.lx)} ${f(e.ly)}L${f(e.lx + ex)} ${f(e.ly + ey)}L${f(p.x)} ${f(p.y)}L${f(e.rx + ex)} ${f(e.ry + ey)}L${f(e.rx)} ${f(e.ry)}Z`;
    if (e.up) front += tail;
    else back += tail;
    this.front.setAttribute("d", front);
    this.back.setAttribute("d", back);
  }
}

let live: Ribbon | null = null;
export const setRibbon = (r: Ribbon | null) => (live = r);
export const ribbon = () => live;
