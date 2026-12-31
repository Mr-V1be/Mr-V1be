import { el, type Attributes } from "../../svg-markup.js";
import type { Rect } from "../layout.js";

export function rect(
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  radius = 0,
  more: Attributes = {},
): string {
  return el("rect", { x, y, width, height, rx: radius === 0 ? undefined : radius, fill, ...more });
}

export function box({ x, y, width, height }: Rect, fill: string, radius = 0, more: Attributes = {}): string {
  return rect(x, y, width, height, fill, radius, more);
}

export function circle(cx: number, cy: number, r: number, fill: string, more: Attributes = {}): string {
  return el("circle", { cx, cy, r, fill, ...more });
}

export function path(d: string, fill: string, more: Attributes = {}): string {
  return el("path", { d, fill, ...more });
}

export function stroke(d: string, color: string, width = 2, more: Attributes = {}): string {
  return el("path", {
    d,
    fill: "none",
    stroke: color,
    "stroke-width": width,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    ...more,
  });
}

/** For lines that end exactly where they are told to, without a round cap past the end. */
export const FLAT_ENDS = { "stroke-linecap": "butt" } as const;

/** A part with some thickness: its darker side shows along the lower edge, `side` units high. */
export function solid(
  area: Rect,
  colors: { readonly face: string; readonly side: string },
  side: number,
  radius = 0,
): string[] {
  return [box(area, colors.side, radius), box({ ...area, height: area.height - side }, colors.face, radius)];
}

export function group(children: readonly string[], more: Attributes = {}): string {
  return el("g", more, children);
}
