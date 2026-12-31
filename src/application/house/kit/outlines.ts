import type { Rect } from "../layout.js";

// Path data of simple figures, for paths and clips made of several parts.

/** A quarter of a circle, clockwise: `right` and `down` tell where it leads. */
export function corner(radius: number, right: 1 | -1, down: 1 | -1): string {
  return radius === 0 ? "" : `a${radius} ${radius} 0 0 1 ${right * radius} ${down * radius}`;
}

export function square({ x, y, width, height }: Rect): string {
  return `M${x} ${y}h${width}v${height}h${-width}z`;
}

export type Corners = readonly [topLeft: number, topRight: number, bottomRight: number, bottomLeft: number];

export function rounded({ x, y, width, height }: Rect, radius: number | Corners): string {
  const [topLeft, topRight, bottomRight, bottomLeft] =
    typeof radius === "number" ? [radius, radius, radius, radius] : radius;
  return [
    `M${x + topLeft} ${y}h${width - topLeft - topRight}${corner(topRight, 1, 1)}`,
    `v${height - topRight - bottomRight}${corner(bottomRight, -1, 1)}`,
    `h${bottomRight + bottomLeft - width}${corner(bottomLeft, -1, -1)}`,
    `v${bottomLeft + topLeft - height}${corner(topLeft, 1, -1)}z`,
  ].join("");
}

/** A circle, or an ellipse with a radius of its own along y. */
export function ring(x: number, y: number, radius: number, radiusY = radius): string {
  const half = (along: 1 | -1) => `a${radius} ${radiusY} 0 0 1 ${along * radius * 2} 0`;
  return `M${x - radius} ${y}${half(1)}${half(-1)}z`;
}
