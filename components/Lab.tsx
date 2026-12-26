"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import type { Lab } from "@/lib/types";
import { go } from "@/lib/nav";
import { update, useProgress } from "@/lib/progress";
import { isCalm, tick, toss } from "@/lib/motion";
import { ribbon } from "@/lib/ribbon";
import { getWeather, type Weather } from "@/lib/weather";
import { Shell } from "./Shell";
import { Icon, Note } from "./ui";

type Live = { is: "idle" | "loading" | "city" | "network"; city: string; weather?: Weather };
const messages = { city: "The service knows no place with that name. Check the spelling.", network: "The weather service did not answer. Check your connection and try again." };

export function LabScreen({ lab }: { lab: Lab }) {
  const p = useProgress();
  const { steps } = lab;
  const [i, setI] = useState(() => Math.min(p.lab, steps.length - 1));
  const [acted, setActed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState<number[]>([]);
  const [live, setLive] = useState<Live>({ is: "idle", city: "" });
  const [copied, setCopied] = useState(false);
  const parts = useRef<Record<string, HTMLElement | null>>({});
  const parcel = useRef<HTMLDivElement>(null);
  const here = useRef(true);
  useEffect(() => ((here.current = true), () => void (here.current = false)), []);

  const step = steps[i];
  const isLive = i === steps.length - 1;
  const n = i + (acted ? 1 : 0); // how much of the card exists

  /** One trip between the card and a service. */
  const fly = async (from: string, to: string, label: string) => {
    const el = parcel.current, a = parts.current[from], b = parts.current[to];
    if (!el || !a || !b || isCalm()) return;
    el.textContent = label;
    const o = el.offsetParent!.getBoundingClientRect();
    const mid = (r: DOMRect) => `${r.left + r.width / 2 - o.left}px ${r.top + r.height / 2 - o.top}px`;
    await el.animate(
      [
        { translate: mid(a.getBoundingClientRect()), opacity: 1, scale: 0.9 },
        { scale: 1.2, opacity: 1, offset: 0.5 },
        { translate: mid(b.getBoundingClientRect()), opacity: 1, scale: 0.9 },
      ],
      { duration: 400, easing: "cubic-bezier(.5,0,.3,1)" },
    ).finished.catch(() => {});
    if (to !== "card") b.animate([{ scale: 1.12 }, { scale: 0.96 }, { scale: 1 }], { duration: 220 });
  };

  const act = async () => {
    if (busy || acted) return;
    tick();
    setBusy(true);
    if (i === 1) { await fly("card", "geo", "Delhi?"); await fly("geo", "card", "200 OK"); }
    if (i === 3) { await fly("card", "sky", "28.65, 77.23"); await fly("sky", "card", "200 OK"); }
    if (i === 4) { await fly("card", "geo", "Zzzqx?"); await fly("geo", "card", "200 OK"); }
    if (!here.current) return;
    setBusy(false);
    setActed(true);
    ribbon()?.pluck();
  };

  const pick = (k: number) => {
    if (acted) return;
    setTried([...tried.filter((t) => t !== k), k]);
    tick();
    if (k === step.answer) {
      setActed(true);
      ribbon()?.pluck();
    }
  };

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    const city = live.city.trim();
    if (!city || live.is === "loading") return;
    setLive({ is: "loading", city: live.city, weather: undefined });
    const result = await getWeather(city, async (to, trip) => {
      await fly("card", to, to === "geo" ? city : "Its place");
      await trip.then(() => fly(to, "card", "200 OK"), () => {});
    });
    if (!here.current) return;
    if (result.ok) {
      setLive({ is: "idle", city: live.city, weather: result.weather });
      setActed(true);
      ribbon()?.pluck();
    } else {
      setLive({ is: result.reason, city: live.city });
    }
  };

  const move = (to: number) => {
    setI(to);
    setActed(false);
    setTried([]);
    update({ lab: to });
  };
  const close = () => go("/", document.querySelector("[data-field]"));
  const finish = () => {
    update({ lab: 0 });
    close();
  };
  const next = () => (isLive ? finish() : move(i + 1));

  const all = steps.filter((s) => s.code && s !== steps[4]).map((s) => s.code!.replaceAll("?name=Delhi&count=1\"", "?count=1&name=\" + encodeURIComponent(city)"));
  const program = `async function weather(city) {\n${[...all.slice(0, 2), steps[5].choices![steps[5].answer!].text, ...all.slice(2)].join("\n").replace(/^/gm, "  ")}\n  return { city: name, temperature: current.temperature_2m }\n}`;

  const broken = n === 5;
  const w = live.weather;
  return (
    <Shell
      level="beginner"
      progress={(i + (acted ? 1 : 0.5)) / steps.length}
      spoken={`Step ${i + 1} of ${steps.length}`}
      part={`lab${i}`}
      onClose={close}
      onNext={acted ? next : undefined}
      onBack={i ? () => move(i - 1) : undefined}
      words={
        <>
          <h1 tabIndex={-1}>{step.title}</h1>
          <p>{step.text}</p>
          {step.code && <pre>{step.code}</pre>}
          {step.choices && (
            <ol className="guards">
              {step.choices.map((c, k) => {
                const state = !tried.includes(k) ? "" : k === step.answer ? "right" : "wrong";
                return (
                  <li key={c.text} data-state={state}>
                    <button onClick={() => pick(k)} aria-disabled={acted}>{c.text}</button>
                    <p role="status">{state && k === tried.at(-1) ? c.why : ""}</p>
                  </li>
                );
              })}
            </ol>
          )}
          {isLive && acted && (
            <button
              className="link"
              onClick={() => navigator.clipboard.writeText(program).then(() => setCopied(true), () => setCopied(false))}
            >
              {copied ? "Copied" : "Copy the whole program"}
            </button>
          )}
        </>
      }
      bench={
        <div className="bench">
          <div className="services">
            {(["geo", "sky"] as const).map((id) => (
              <motion.div key={id} ref={(el) => { parts.current[id] = el; }} className="service" data-in={n > 0} initial={false} animate={{ y: n > 0 ? 0 : -14, rotate: n > 0 ? 0 : id === "geo" ? -5 : 5 }} transition={toss}>
                {id === "geo" ? "Place finder" : "Weather service"}
              </motion.div>
            ))}
            <svg className="cords" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-in={n > 0}>
              <path d="M25 0C25 60 42 40 42 100" vectorEffect="non-scaling-stroke" />
              <path d="M75 0C75 60 58 40 58 100" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <motion.div
            ref={(el) => { parts.current.card = el; }}
            className="weather"
            data-made={n >= 2}
            initial={false}
            animate={broken ? { rotate: -7, y: 26, x: -8 } : { rotate: 0, y: 0, x: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: broken ? 7 : 16 }}
          >
            {isLive ? (
              <form onSubmit={ask}>
                <label htmlFor="city" className="hidden">City</label>
                <input id="city" value={live.city} placeholder="Any city" autoComplete="off" onChange={(e) => setLive({ ...live, city: e.target.value, is: live.is === "loading" ? "loading" : "idle" })} />
                <div aria-live="polite">
                  {w ? (
                    <>
                      <motion.b key={`${w.city}${w.temperature}`} className="temp" initial={{ y: 40, scale: 0.7 }} animate={{ y: 0, scale: 1 }} transition={toss}>{w.temperature}°</motion.b>
                      <p>{w.city}{w.country && `, ${w.country}`}. Wind {w.wind} km/h.</p>
                    </>
                  ) : live.is === "loading" ? (
                    <p>Asking…</p>
                  ) : live.is !== "idle" ? (
                    <p className="sorry">{messages[live.is]}</p>
                  ) : null}
                </div>
                <button className="send" aria-disabled={live.is === "loading"}>{w ? "Ask again" : step.action} <Icon name="arrow" /></button>
              </form>
            ) : n < 2 ? (
              <p className="blank">Your weather card</p>
            ) : n === 2 ? (
              <motion.pre initial={{ y: 30 }} animate={{ y: 0 }} transition={toss}>{'{ "results": [{\n  "name": "Delhi",\n  "latitude": 28.65,\n  "longitude": 77.23,\n  "timezone": "Asia/Kolkata"\n}] }'}</motion.pre>
            ) : broken ? (
              <>
                <h2>Zzzqx</h2>
                <pre className="crash">TypeError: Cannot read properties of undefined (reading &#39;0&#39;)</pre>
              </>
            ) : n >= 6 ? (
              <>
                <h2>Zzzqx</h2>
                <p>City not found</p>
              </>
            ) : (
              <>
                <h2>Delhi</h2>
                {n === 3 ? <p>28.65, 77.23</p> : <motion.b className="temp" initial={{ y: 40, scale: 0.7 }} animate={{ y: 0, scale: 1 }} transition={toss}>17.4°</motion.b>}
              </>
            )}
          </motion.div>
          <div ref={parcel} className="trip" aria-hidden="true" />
          <div className="foot"><Note>{acted ? step.reply : undefined}</Note></div>
        </div>
      }
      steps={
        <>
          {i > 0 && <button className="prev" onClick={() => move(i - 1)} aria-label="Back"><Icon name="arrow" turn={Math.PI} /></button>}
          {acted || step.choices || isLive ? (
            <button className="go" data-ready={acted} onClick={next}>{isLive ? "Finish" : "Next"} <Icon name="arrow" /></button>
          ) : (
            <button className="go act" data-ready onClick={act} aria-disabled={busy}>{step.action}</button>
          )}
        </>
      }
    />
  );
}
