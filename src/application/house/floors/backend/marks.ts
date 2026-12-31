import type { Attributes } from "../../../svg-markup.js";
import { square } from "../../kit/outlines.js";
import { path, stroke } from "../../kit/shapes.js";

/** The short form of a point, for the long lists of this room. */
export type Point = readonly [x: number, y: number];

/** Equal steps between the centers of `count` things spread over a span. */
export function spread(from: number, to: number, count: number): readonly number[] {
  const step = (to - from) / count;
  return Array.from({ length: count }, (_, index) => from + step * (index + 0.5));
}

/** Many equal boxes in one path. */
export function cells(
  corners: readonly Point[],
  width: number,
  height: number,
  fill: string,
  more: Attributes = {},
): string {
  return path(corners.map(([x, y]) => square({ x, y, width, height })).join(""), fill, more);
}

/** Many equal round lamps in one path. */
export function dots(centers: readonly Point[], diameter: number, color: string, more: Attributes = {}): string {
  return stroke(centers.map(([x, y]) => `M${x} ${y}h0`).join(""), color, diameter, more);
}

/** Many separate straight lines in one path. */
export function lines(
  segments: readonly (readonly [from: Point, to: Point])[],
  color: string,
  width: number,
  more: Attributes = {},
): string {
  return stroke(segments.map(([[x1, y1], [x2, y2]]) => `M${x1} ${y1}L${x2} ${y2}`).join(""), color, width, more);
}
