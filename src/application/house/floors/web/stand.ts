import { PALETTE } from "../../kit/palette.js";
import { circle, rect } from "../../kit/shapes.js";
import { SCENE } from "../../layout.js";
import { AXIS, WINDOW_BOTTOM } from "./frame.js";

/** The stand and what is fixed to it. */
export const STEEL = { face: PALETTE.metal, side: "#8FA0BC" } as const;
/** Distance from the axis to the middle of a leg. */
const LEG = { offset: 132, width: 8 } as const;
const FOOT = { width: 60, height: 5 } as const;
const WHEEL = { radius: 4, inset: 8 } as const;
const LEDGE = { width: 176, height: 4 } as const;
const BRACE = { height: 3, drop: 7 } as const;

/** Where the cable comes to the stand: the right side of the right leg, on the middle line of the brace. */
export const RIGHT_LEG = AXIS + LEG.offset + LEG.width / 2;
export const BRACE_LINE = WINDOW_BOTTOM + BRACE.drop + BRACE.height / 2;

/** A board on wheels: two legs with feet, a brace between them and a ledge for the pencil under the screen. */
export function drawStand(): readonly string[] {
  const floor = SCENE.height;
  const foot = floor - WHEEL.radius * 2 - FOOT.height + 1;
  const legs = [AXIS - LEG.offset, AXIS + LEG.offset];
  return [
    rect(AXIS - LEG.offset, WINDOW_BOTTOM + BRACE.drop, LEG.offset * 2, BRACE.height, STEEL.side),
    ...legs.flatMap((x) => [
      rect(x - LEG.width / 2, WINDOW_BOTTOM - 2, LEG.width, foot - WINDOW_BOTTOM + 3, STEEL.face),
      rect(x + LEG.width / 6, WINDOW_BOTTOM - 2, LEG.width / 3, foot - WINDOW_BOTTOM + 3, STEEL.side),
      ...[-1, 1].flatMap((side) => {
        const wheel = x + side * (FOOT.width / 2 - WHEEL.inset);
        return [
          circle(wheel, floor - WHEEL.radius, WHEEL.radius, PALETTE.ink),
          circle(wheel, floor - WHEEL.radius, 1.3, PALETTE.metal),
        ];
      }),
      rect(x - FOOT.width / 2, foot, FOOT.width, FOOT.height, STEEL.face, FOOT.height / 2),
    ]),
  ];
}

/** Drawn over the window, because the ledge and the pencil on it stand in front of the screen. */
export function drawLedge(): readonly string[] {
  return [
    rect(AXIS - LEDGE.width / 2, WINDOW_BOTTOM, LEDGE.width, LEDGE.height, STEEL.face, 1.5),
    rect(AXIS - LEDGE.width / 2 + 2, WINDOW_BOTTOM + LEDGE.height - 1.4, LEDGE.width - 4, 1.4, STEEL.side, 0.7),
  ];
}
