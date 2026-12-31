import { slidingWindow } from "../../kit/clip.js";
import type { SceneContext } from "../../kit/scene.js";
import { group, rect, stroke } from "../../kit/shapes.js";
import { shift } from "../../kit/states.js";
import type { Span } from "../../kit/timeline.js";
import type { Rect } from "../../layout.js";
import { SCREEN } from "./frame.js";
import { drawMarks, type Marks } from "./ink.js";
import { ACT, changeInAct } from "./story.js";

const PAPER = { fill: "#17336A", line: "#2A4A86", step: 12 } as const;
/** The clip hides a little past the area, so round line ends on its border do not show as dots on blank paper. */
const BLEED = 1.5;

type Direction = "down" | "left" | "right";

/** One sweep of the pencil: the marks inside the area appear behind its tip. */
export interface Sweep {
  readonly area: Rect;
  readonly toward: Direction;
  readonly seconds: number;
  /** The other coordinate of the tip: y for a horizontal sweep, x for a vertical one. */
  readonly tip: number;
  /**
   * Direction from the tip to the end of the pencil at the start and at the end, in degrees clockwise from the right.
   */
  readonly lean: readonly [number, number];
  readonly marks: Marks;
}

export interface TimedSweep extends Sweep, Span {}

/** Where the clip waits before its sweep. */
const AWAY: Readonly<Record<Direction, (area: Rect) => readonly [x: number, y: number]>> = {
  right: ({ width }) => [-width - BLEED, 0],
  left: ({ width }) => [width + BLEED, 0],
  down: ({ height }) => [0, -height - BLEED],
};

export function drawSweeps(context: SceneContext, act: number, sweeps: readonly TimedSweep[]): readonly string[] {
  return sweeps.map(({ area, toward, from, to, marks }) => {
    const [x, y] = AWAY[toward](area);
    const slide = (sign: 1 | -1) =>
      changeInAct(context, act, shift(x * sign, y * sign), [{ from, to, css: shift(0) }], ACT.paperAway);
    return slidingWindow(context, { outline: area, slide }, drawMarks(marks));
  });
}

export function drawPaper(): string {
  const { width, height } = SCREEN;
  const margin = (width % PAPER.step) / 2;
  const columns = Array.from(
    { length: Math.floor(width / PAPER.step) + 1 },
    (_, index) => `M${margin + index * PAPER.step} 0v${height}`,
  );
  const rows = Array.from({ length: height / PAPER.step - 1 }, (_, index) => `M0 ${(index + 1) * PAPER.step}h${width}`);
  return group([
    rect(-1, -1, width + 2, height + 2, PAPER.fill),
    stroke([...columns, ...rows].join(""), PAPER.line, 0.5),
  ]);
}
