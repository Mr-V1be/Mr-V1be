import { CABLE_WIDTH, drawPlug } from "../../kit/plug.js";
import type { Outlet } from "../../kit/scene.js";
import { FLAT_ENDS, group, rect, stroke } from "../../kit/shapes.js";
import { LAYOUTS, branchEnd, pointInScene } from "../../layout.js";
import { HEAD } from "./machine.js";
import { COLOR } from "./plan.js";

const BEND = 8;
const CLIP = { length: 4, width: 8.5 } as const;
const GLAND = { length: 6, height: 12 } as const;
/**
 * On a phone the cable runs straight into the wall, so it leaves the machine at the height where the pipe of the floor
 * comes.
 */
const LEVEL = Math.round(pointInScene(LAYOUTS.phone, branchEnd(LAYOUTS.phone)).y);

const clip = (x: number, y: number, width: number, height: number): string =>
  rect(x - width / 2, y - height / 2, width, height, COLOR.metal, 1.6);

/**
 * The machine is fed by the pipe of its floor: one cable along the wall, over the archive, into the outlet on the
 * right.
 */
export function drawFeed(outlet: Outlet): string {
  const { x, y, socket, pipe } = outlet;
  const start = HEAD.x + HEAD.width;
  const gland = rect(start - 1, LEVEL - GLAND.height / 2, GLAND.length + 1, GLAND.height, COLOR.metalDark, 2);
  const clips = (end: number) =>
    [1, 2].map((index) => clip(start + ((end - start) * index) / 3, LEVEL, CLIP.length, CLIP.width));
  if (!socket) return group([stroke(`M${start} ${LEVEL}H${x}`, pipe.tube, CABLE_WIDTH, FLAT_ENDS), ...clips(x), gland]);
  const plug = drawPlug(outlet);
  const drop = plug.back - BEND;
  const bend = `${BEND} ${BEND} 0 0`;
  return group([
    stroke(
      `M${start} ${LEVEL}H${drop - BEND}a${bend} 1 ${BEND} ${BEND}V${y - BEND}a${bend} 0 ${BEND} ${BEND}H${plug.middle}`,
      pipe.tube,
      CABLE_WIDTH,
      FLAT_ENDS,
    ),
    ...clips(drop),
    clip(drop, (LEVEL + y) / 2, CLIP.width, CLIP.length),
    ...plug.parts,
    gland,
  ]);
}
