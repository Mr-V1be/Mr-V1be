import { windowButtons } from "../../kit/marks.js";
import { rounded } from "../../kit/outlines.js";
import { PALETTE } from "../../kit/palette.js";
import { path, rect, stroke } from "../../kit/shapes.js";
import { AXIS, SCREEN, WINDOW, WINDOW_BOTTOM } from "./frame.js";

const COLOR = { frame: PALETTE.ink, field: "#202C46", glyph: "#7C90B8" } as const;
const BUTTONS = { radius: 3.5, first: 15, step: 13 } as const;
const ADDRESS = { width: 148, height: 11 } as const;
const OPENING_RADIUS = 4;
const LOCK = { width: 5, height: 4 } as const;

/** Goes under the screen and shows only where a scaled edge is half transparent. */
export function drawBacking(): string {
  return rect(SCREEN.x - 1, SCREEN.y - 1, SCREEN.width + 2, SCREEN.height + 2, COLOR.frame);
}

/** Lies over the screen, so the rounded corners of the opening are cut once, whatever the screen shows. */
function frame(): string {
  const { x, y, width, radius } = WINDOW;
  const outer = rounded({ x, y, width, height: WINDOW_BOTTOM - y }, radius);
  return path(outer + rounded(SCREEN, OPENING_RADIUS), COLOR.frame, { "fill-rule": "evenodd" });
}

/** Buttons and the address bar share one middle line; the address itself is only a dash. */
export function drawWindow(): readonly string[] {
  const middle = WINDOW.y + WINDOW.bar / 2;
  const field = { x: AXIS - ADDRESS.width / 2, y: middle - ADDRESS.height / 2 };
  const lock = { x: AXIS - 27, y: middle - LOCK.height / 2 + 1 };
  return [
    frame(),
    ...windowButtons(BUTTONS.first, middle, BUTTONS.radius, BUTTONS.step),
    rect(field.x, field.y, ADDRESS.width, ADDRESS.height, COLOR.field, ADDRESS.height / 2),
    rect(lock.x, lock.y, LOCK.width, LOCK.height, COLOR.glyph, 1),
    stroke(`M${lock.x + 1.1} ${lock.y}v-1a1.4 1.4 0 0 1 2.8 0v1`, COLOR.glyph, 1),
    stroke(`M${lock.x + 11} ${middle}h40`, COLOR.glyph, 2),
  ];
}
