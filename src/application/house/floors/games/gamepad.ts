import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, group, path, rect } from "../../kit/shapes.js";
import { HIDDEN, fade, zoom } from "../../kit/states.js";
import type { Key } from "../../kit/timeline.js";
import { SHELF } from "./cabinet.js";
import { PLASTIC } from "./palette.js";
import { STORY, storyOf } from "./story.js";

const COLOR = { cap: "#4A3C7E", stand: "#1B1238", standFront: "#2A1D52" } as const;
/** The middle of the pad between its buttons; the stand under it reaches the floor of the niche. */
const PAD = { x: SHELF.axis(1), y: SHELF.floor - 26, scale: 0.84 } as const;
/** Half of the width and the upper edge, as they stand in the scene. */
export const PAD_EDGES = { x: PAD.x, side: 46.5 * PAD.scale, top: PAD.y - 21 * PAD.scale } as const;
const BUTTONS = { x: 25, y: -7, step: 7.6, radius: 3.6 } as const;

const BODY =
  "M-23 -21H23C34 -21 40.5 -15.5 42.5 -5L46 14C48 25.5 39.5 30 33 23.5L23.5 14H-23.5" +
  "L-33 23.5C-39.5 30 -48 25.5 -46 14L-42.5 -5C-40.5 -15.5 -34 -21 -23 -21Z";
const GRIPS =
  "M44.6 6.4L46 14C48 25.5 39.5 30 33 23.5L23.5 14H-23.5L-33 23.5C-39.5 30 -48 25.5 -46 14" +
  "L-44.6 6.4C-43.5 14 -38 17.5 -32.5 12.5L-28.5 9H28.5L32.5 12.5C38 17.5 43.5 14 44.6 6.4Z";

/** A coloured button of the pad: it goes down and its ring lights up at every press. */
function drawButton(context: SceneContext, x: number, y: number, color: string, presses: readonly number[]): string {
  if (presses.length === 0) return circle(x, y, BUTTONS.radius, color);
  const answer = (rest: string, pressed: string): string =>
    storyOf(context).play(
      presses.flatMap((press): Key[] => [
        [press - 0.1, rest],
        [press, pressed],
        [press + 0.14, pressed],
        [press + 0.42, rest],
      ]),
      { easing: "ease-in-out" },
    );
  return group([
    circle(x, y, BUTTONS.radius + 3.4, color, {
      opacity: 0,
      class: answer(`${HIDDEN};${zoom(0.6)}`, `${fade(0.5)};${zoom(1)}`),
    }),
    circle(x, y, BUTTONS.radius, color, { class: answer(zoom(1), zoom(0.8)) }),
  ]);
}

function drawStand(): string {
  const height = (SHELF.floor - PAD.y) / PAD.scale;
  return group([
    rect(-24, height - 4, 48, 4, COLOR.stand, 1.6),
    path(`M-9 8H9L12 ${height - 3}H-12Z`, COLOR.standFront),
  ]);
}

export function drawGamepad(context: SceneContext): string {
  const { x, y, step } = BUTTONS;
  const stick = (cx: number, cy: number): string =>
    group([circle(cx, cy, 7.4, PLASTIC.dark), circle(cx, cy, 4.8, COLOR.cap)]);
  return group(
    [
      drawStand(),
      path(BODY, PLASTIC.shell),
      path(GRIPS, PLASTIC.shade),
      rect(-BUTTONS.x - 2.5, y - 8, 5, 16, PLASTIC.dark, 1.4),
      rect(-BUTTONS.x - 8, y - 2.5, 16, 5, PLASTIC.dark, 1.4),
      stick(-12.5, 5),
      stick(12.5, 5),
      ...[-4.5, 4.5].map((cx) => rect(cx - 2.4, y - 1.2, 4.8, 2.4, PLASTIC.dark, 1.2)),
      drawButton(context, x, y - step, PALETTE.yellow, []),
      drawButton(context, x + step, y, PALETTE.red, []),
      drawButton(context, x - step, y, PALETTE.blue, STORY.digs),
      drawButton(context, x, y + step, PALETTE.green, [...STORY.pulls, STORY.trial]),
    ],
    { transform: `translate(${PAD.x} ${PAD.y}) scale(${PAD.scale})` },
  );
}
