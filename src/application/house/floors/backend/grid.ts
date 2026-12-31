import { SCENE, type Rect } from "../../layout.js";

/**
 * Four columns of one width: 4 × 85 + 3 × 12 = 376. The last 16 units of the scene belong to the wires of the house.
 */
export const COLUMN = { width: 85, gap: 12, count: 4 } as const;

export type ColumnName = "backup" | "storage" | "compute" | "network";
const ORDER: readonly ColumnName[] = ["backup", "storage", "compute", "network"];

export function columnX(name: ColumnName): number {
  return ORDER.indexOf(name) * (COLUMN.width + COLUMN.gap);
}

/** All equipment sits on one grid of rack units that is counted from the top of the tall racks. */
const UNIT = { height: 16, gap: 2, count: 11 } as const;
const HEADER = 14;
const FEET = 6;
const BASE = 6;
const BAY_BOTTOM = SCENE.height - FEET - BASE;
const BAY_TOP = BAY_BOTTOM - UNIT.count * UNIT.height;
export const RACK_TOP = BAY_TOP - HEADER;

export const FRAME = { post: 6, face: 8, header: HEADER, base: BASE, feet: FEET } as const;

/** Number of the first unit in the low cabinet; the space above belongs to the screen and the cat. */
export const LOW_FIRST_UNIT = 5;

export function unitY(unit: number): number {
  return BAY_TOP + unit * UNIT.height;
}

export function rackTop(firstUnit: number): number {
  return unitY(firstUnit) - HEADER;
}

/** Front panel of a device that takes `units` rows of the column. */
export function panel(column: ColumnName, unit: number, units = 1): Rect {
  return {
    x: columnX(column) + FRAME.face,
    y: unitY(unit) + UNIT.gap / 2,
    width: COLUMN.width - FRAME.face * 2,
    height: units * UNIT.height - UNIT.gap,
  };
}
