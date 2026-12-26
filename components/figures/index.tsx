"use client";
import type { Figure } from "@/lib/types";
import { Flow } from "./Flow";
import { Sort } from "./Sort";
import { Dial } from "./Dial";
import { Code } from "./Code";
import { Order } from "./Order";
import { Compose } from "./Compose";

export type ToyProps<F> = { figure: F; onDone: () => void };

export function FigureView({ figure, onDone }: ToyProps<Figure>) {
  switch (figure.kind) {
    case "flow": return <Flow figure={figure} onDone={onDone} />;
    case "sort": return <Sort figure={figure} onDone={onDone} />;
    case "dial": return <Dial figure={figure} onDone={onDone} />;
    case "code": return <Code figure={figure} onDone={onDone} />;
    case "order": return <Order figure={figure} onDone={onDone} />;
    case "compose": return <Compose figure={figure} onDone={onDone} />;
  }
}
