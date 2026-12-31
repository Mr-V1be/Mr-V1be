import type { TextStyle } from "../../ports.js";
import type { ImageCanvas } from "../kit/image-canvas.js";
import type { Extent } from "../layout.js";

export interface LetterShape {
  /** Path data of the letter. */
  readonly d: string;
  readonly x: Extent;
  readonly y: Extent;
  /** What the letter takes along x below the baseline. */
  readonly tail: Extent;
}

const extent = (values: readonly number[]): Extent => ({ from: Math.min(...values), to: Math.max(...values) });

/** One letter exactly where it stands in the line, kerning included, with its real edges. */
export function letterShape(
  canvas: ImageCanvas,
  line: string,
  index: number,
  start: number,
  baseline: number,
  style: TextStyle,
): LetterShape {
  const letter = line.charAt(index);
  const { d, points } = canvas.outline(
    letter,
    start + canvas.measure(line.slice(0, index + 1), style) - canvas.measure(letter, style),
    baseline,
    style,
  );
  const y = extent(points.map((point) => point.y));
  const tail = points.filter((point) => point.y > (baseline + y.to) / 2);
  return { d, x: extent(points.map((point) => point.x)), y, tail: extent(tail.map((point) => point.x)) };
}
