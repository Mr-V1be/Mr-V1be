import { check } from "../../kit/marks.js";
import { circle, group, rect, stroke } from "../../kit/shapes.js";
import { UI } from "./palette.js";

/** Measures and small parts that repeat in every region of the application. */
export const PAD = 7;
export const BADGE = 5;
export const WORD = { role: "heading", size: 12 } as const;
/** From the middle of a bar to the baseline of its word; the tails of g and p need a little more room below. */
export const WORD_DROP = WORD.size * 0.36 - 0.6;

export function drawDoneBadge(x: number, y: number): string {
  return group([circle(x, y, BADGE, UI.done), check(x, y, 2.35, UI.onDone, 1.7)]);
}

const ICON_BOX = 9;

/** The sign of the application: an arrow that sends things up. */
export function drawAppIcon(x: number, y: number, size: number = ICON_BOX): string {
  return group(
    [
      rect(0, 0, ICON_BOX, ICON_BOX, UI.progress, 2.6),
      stroke("M4.5 6.7V2.3M2.5 4.3L4.5 2.3L6.5 4.3", UI.onUpdate, 1.3),
    ],
    { transform: `translate(${x} ${y}) scale(${size / ICON_BOX})` },
  );
}
