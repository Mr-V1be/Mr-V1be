import { PALETTE } from "./palette.js";
import { circle, stroke } from "./shapes.js";

/** A check mark; `size` is a half of its width, x and y are its middle. */
export function check(x: number, y: number, size: number, color: string, width: number): string {
  return stroke(
    `M${x - size} ${y + size * 0.05}l${size * 0.72} ${size * 0.72}l${size * 1.28} ${-size * 1.44}`,
    color,
    width,
  );
}

/** Close, minimise and maximise of a window, from its left corner; `x` is the middle of the first one. */
export function windowButtons(x: number, y: number, radius: number, step: number): string[] {
  return [PALETTE.red, PALETTE.yellow, PALETTE.green].map((color, index) => circle(x + index * step, y, radius, color));
}
