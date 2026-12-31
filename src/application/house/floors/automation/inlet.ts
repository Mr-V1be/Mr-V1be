import { circle, group, rect, stroke } from "../../kit/shapes.js";
import { COLOR, STATION } from "./plan.js";

/**
 * A mail slot in the wall over the beginning of the belt. It is as dark as the machine, so it does not argue with the
 * headline beside it.
 */
const PLATE = { width: 62, height: 34, y: 90, radius: 5, edge: 2.5 } as const;
const SLIT = { width: 50, height: 6, bottom: 8, lip: 2.5 } as const;
const SLIT_Y = PLATE.y + PLATE.height - SLIT.bottom - SLIT.height;
const SCREW = { radius: 1.6, inset: 6 } as const;
/** The engraved envelope tells the slot from a vent. */
const SIGN = { width: 15, height: 10, y: PLATE.y + 5.5 } as const;

/** Things come out of the slit over its lower lip, so they become visible along this line. */
export const SLOT_EDGE = SLIT_Y + 2;

export function drawInlet(): string {
  const axis = STATION.inlet;
  const left = axis - PLATE.width / 2;
  const sign = { left: axis - SIGN.width / 2, right: axis + SIGN.width / 2 } as const;
  return group([
    rect(left, PLATE.y + PLATE.edge, PLATE.width, PLATE.height, COLOR.recess, PLATE.radius),
    rect(left, PLATE.y, PLATE.width, PLATE.height, COLOR.body, PLATE.radius),
    rect(sign.left, SIGN.y, SIGN.width, SIGN.height, COLOR.paperDim, 1.8),
    stroke(
      `M${sign.left + 1.6} ${SIGN.y + 2}L${axis} ${SIGN.y + 6}L${sign.right - 1.6} ${SIGN.y + 2}`,
      COLOR.body,
      1.6,
    ),
    ...[left + SCREW.inset, left + PLATE.width - SCREW.inset].map((x) =>
      circle(x, PLATE.y + SCREW.inset, SCREW.radius, COLOR.seam),
    ),
    rect(axis - SLIT.width / 2, SLIT_Y, SLIT.width, SLIT.height, COLOR.recess, 2),
    rect(axis - SLIT.width / 2, SLIT_Y + SLIT.height, SLIT.width, SLIT.lip, COLOR.copper, 1.2),
  ]);
}
