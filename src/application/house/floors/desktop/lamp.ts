import { circle, group, path, rect, stroke } from "../../kit/shapes.js";
import type { Point } from "../../layout.js";
import { DESK, LEG_AXIS } from "./desk.js";
import { GEAR, LIGHT, WOOD } from "./palette.js";

const SHADE = { top: 15, bottom: 42, height: 19, y: 46 } as const;
const OPENING = SHADE.y + SHADE.height;
/** Lifts the joint so far that the arm passes over the shade without touching it. */
const NECK = 10;
const ELBOW = { x: LEG_AXIS, y: 80 } as const;
/** Upper jaw of the clamp at the back edge of the desk; the lower one is behind the leg. */
const JAW = { width: 14, height: 4 } as const;
/** Half of the width of the light on the desk. */
const POOL = { outer: 56, core: 38 } as const;

/** The light behind the things on the desk: flat, from the shade to the top. */
export function drawLight(center: number): string {
  const beam = (reach: number, mouth: number, fill: string, opacity: number) =>
    path(`M${center - mouth} ${OPENING}h${mouth * 2}L${center + reach} ${DESK.top}H${center - reach}Z`, fill, {
      opacity,
    });
  const half = SHADE.bottom / 2;
  return group([beam(POOL.outer, half - 1, LIGHT.cone, 0.75), beam(POOL.core, half - 8, LIGHT.core, 0.7)]);
}

export function drawPool(center: number): string {
  return rect(center - POOL.outer, DESK.top, POOL.outer * 2, 2.4, WOOD.lit);
}

/** An architect lamp on a clamp: it stands on the axis of the leg, and its shade hangs exactly over the laptop. */
export function drawLamp(center: number, lit: boolean): string {
  const pivot = { x: center, y: SHADE.y - NECK };
  const arm = (from: Point, to: Point) => stroke(`M${from.x} ${from.y}L${to.x} ${to.y}`, GEAR.metal, 3.4);
  const joint = ({ x, y }: Point, r: number) => [circle(x, y, r, GEAR.body), circle(x, y, r * 0.38, GEAR.shine)];
  const foot = { x: LEG_AXIS, y: DESK.top - 11 };
  return group([
    rect(LEG_AXIS - JAW.width / 2, DESK.top - JAW.height, JAW.width, JAW.height, GEAR.body, 1.5),
    rect(LEG_AXIS - 3, foot.y, 6, 8, GEAR.side),
    arm(foot, ELBOW),
    arm(ELBOW, pivot),
    ...joint(foot, 4),
    ...joint(ELBOW, 4.6),
    circle(center, OPENING - 0.5, 6.5, lit ? LIGHT.bulb : LIGHT.off),
    rect(center - 3.5, pivot.y, 7, NECK + 2, GEAR.side),
    path(
      `M${center - SHADE.top / 2} ${SHADE.y}h${SHADE.top}q2 0 3 2` +
        `L${center + SHADE.bottom / 2} ${OPENING - 2}v2h${-SHADE.bottom}v-2` +
        `L${center - SHADE.top / 2 - 3} ${SHADE.y + 2}q1 -2 3 -2z`,
      GEAR.body,
    ),
    rect(center - SHADE.bottom / 2, OPENING - 2, SHADE.bottom, 2, GEAR.metal),
    ...joint(pivot, 4),
  ]);
}
