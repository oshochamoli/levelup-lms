"use client";
import { useEffect, useRef, useState } from "react";
import { LEVELS, type Level, type Role, type RoleId } from "@/lib/types";
import { update } from "@/lib/progress";
import { tick } from "@/lib/motion";

const about: Record<Level, string> = {
  rookie: "Starting from zero",
  beginner: "I know a few basics",
  intermediate: "I already do some of this",
  advanced: "Give me the hard parts",
};

export function Start({ roles }: { roles: Role[] }) {
  const [role, setRole] = useState<RoleId>();
  const [on, setOn] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (role) title.current?.focus();
  }, [role]);

  const rows = role
    ? LEVELS.map((l) => ({ id: l, name: l, text: about[l], pick: () => update({ role, level: l }) }))
    : roles.map((r) => ({ id: r.id, name: r.name, text: r.goal, pick: () => (setRole(r.id), setOn(0)) }));

  return (
    <main className={`start ${role ? "levels" : "goals"}`} data-field>
      <header>
        <div>
          <h1 ref={title} tabIndex={-1} key={role ? "l" : "g"}>
            {role ? "Where do you start?" : "What do you want to become?"}
          </h1>
          <p className="credit">Field guide, built by Osho Chamoli</p>
        </div>
        {role && <button className="link" onClick={() => setRole(undefined)}>Back</button>}
      </header>
      <div className="rows" key={role ? "levels" : "goals"}>
        {rows.map((r, i) => (
          <button
            key={r.id}
            className={`row ${role ? r.id : ""}`}
            data-on={i === on}
            style={{ "--i": i } as React.CSSProperties}
            onPointerEnter={() => i !== on && (setOn(i), tick())}
            onFocus={() => setOn(i)}
            onClick={r.pick}
          >
            {i === on && <span className="mark" data-ribbon="lie" data-ribbon-place="start" />}
            <b>{r.name}</b>
            <span>{r.text}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
