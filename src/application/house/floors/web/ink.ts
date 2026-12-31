import { rounded } from "../../kit/outlines.js";
import { stroke } from "../../kit/shapes.js";

const INK = "#A9C4F5";
/** Line widths of the blueprint. */
const PENS = { fine: 0.8, frame: 1.2, text: 1.5, title: 3 } as const;
type Pen = keyof typeof PENS;

/** Path data for every pen that is needed. */
export type Marks = Readonly<Partial<Record<Pen, readonly string[]>>>;

/** A line of text: from, to, middle. */
export type TextLine = readonly [from: number, to: number, y: number];

const PEN_NAMES = Object.keys(PENS) as readonly Pen[];

export function drawMarks(marks: Marks): readonly string[] {
  return PEN_NAMES.flatMap((pen) => {
    const lines = marks[pen] ?? [];
    return lines.length === 0 ? [] : [stroke(lines.join(""), INK, PENS[pen])];
  });
}

/** Several drawings as one, so every pen is used once. */
export function joined(...drawings: readonly Marks[]): Marks {
  return Object.fromEntries(PEN_NAMES.map((pen) => [pen, drawings.flatMap((marks) => marks[pen] ?? [])]));
}

/** A card, a button or a field with round corners; pages list many of them, so all numbers go in one row. */
export const plate = (x: number, y: number, width: number, height: number, radius: number): string =>
  rounded({ x, y, width, height }, radius);

export function textLines(lines: readonly TextLine[]): readonly string[] {
  return lines.map(([from, to, y]) => `M${from} ${y}H${to}`);
}
