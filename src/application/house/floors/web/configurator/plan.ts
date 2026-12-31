import type { Rect } from "../../../layout.js";

/** The picture on the left of the site, right under its top bar. The house is measured on the screen, in its units. */
export const PICTURE: Rect = { x: 0, y: 21, width: 262, height: 159 };
/** The house is symmetrical about the middle of the picture and is seen straight from the front. */
export const AXIS = PICTURE.x + PICTURE.width / 2;
/** Heights of the house from its top to the lawn. */
export const LEVEL = { ridge: 57, eaves: 90, wall: 94, opening: 100, floor: 136, ground: 145 } as const;

/**
 * A hip roof: its ridge is shorter than its eaves, and the seams between metal strips are upright and equally spaced.
 */
export const ROOF = { ridge: 78, eaves: 105, strip: 7 } as const;
export const EAVES: Rect = {
  x: AXIS - ROOF.eaves - 1,
  y: LEVEL.eaves,
  width: ROOF.eaves * 2 + 2,
  height: LEVEL.wall - LEVEL.eaves,
};
export const WALL: Rect = { x: 34, y: LEVEL.wall, width: 194, height: LEVEL.floor - LEVEL.wall };
export const BOARD = 3;

const opening = (x: number, width: number): Rect => ({
  x,
  y: LEVEL.opening,
  width,
  height: LEVEL.floor - LEVEL.opening,
});
/** Four windows from floor to lintel and the door in the middle; every pier between them is 7 wide. */
export const WINDOWS: readonly Rect[] = [41, 81, 148, 188].map((x) => opening(x, 33));
export const DOOR = opening(121, 20);
/** A narrow glass in the middle of the door. */
export const DOOR_GLASS: Rect = { x: AXIS - 1.2, y: LEVEL.opening + 5.4, width: 2.4, height: 25.2 };
export const PIER = 7;
/** On the piers beside the door: a wall lamp above and a clipped bush in a pot below, both on the axis of the pier. */
export const ENTRANCE = {
  axes: [DOOR.x - PIER / 2, DOOR.x + DOOR.width + PIER / 2],
  lamp: { width: 2.6, top: LEVEL.opening + 5, height: 6 },
  bush: { radius: 3, y: LEVEL.floor - 7.4 },
  pot: (x: number) => `M${x - 2.4} ${LEVEL.floor - 5.4}h4.8l-.6 5.4h-3.6z`,
} as const;

export const DECK: Rect = { x: 30, y: LEVEL.floor, width: 202, height: 3 };
/** The deck is the first of three equal steps. */
export const STEPS = { x: 114, width: 34, height: 3, count: 3 } as const;
/** The path is as wide as the steps; its slabs keep the rhythm of the mown lawn. */
export const SLAB = { step: 7, gap: 1, count: 5 } as const;

/** Distances of the seams from the axis, on each side; the last strip is left whole at the corner of the roof. */
export const SEAMS: readonly number[] = Array.from(
  { length: Math.floor(ROOF.eaves / ROOF.strip) - 1 },
  (_, index) => ROOF.strip * (index + 0.5),
);

/** Where a seam meets the ridge or, near the corners, the sloping hip. */
function seamTop(distance: number): number {
  const beyond = Math.max(0, distance - ROOF.ridge) / (ROOF.eaves - ROOF.ridge);
  return LEVEL.ridge + beyond * (LEVEL.eaves - LEVEL.ridge);
}

/** Both seams at a distance from the axis. */
export function seams(): readonly string[] {
  return SEAMS.flatMap((distance) =>
    [-distance, distance].map((offset) => `M${AXIS + offset} ${seamTop(distance)}V${LEVEL.eaves}`),
  );
}

export function roofOutline(): string {
  return (
    `M${AXIS - ROOF.eaves} ${LEVEL.eaves}L${AXIS - ROOF.ridge} ${LEVEL.ridge}` +
    `H${AXIS + ROOF.ridge}L${AXIS + ROOF.eaves} ${LEVEL.eaves}z`
  );
}
