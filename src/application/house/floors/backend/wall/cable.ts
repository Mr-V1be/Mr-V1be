import { CABLE_WIDTH } from "../../../kit/plug.js";
import type { SourcePort } from "../../../shell/shaft.js";
import { COLUMN, columnX, RACK_TOP, type ColumnName } from "../grid.js";

/** The bare wall between the side walls of the room, in the space of the scene. */
export interface WallSpan {
  readonly left: number;
  readonly right: number;
  /** Sockets of the shaft in the order of its pipes, from the top. */
  readonly ports: readonly SourcePort[];
}

export const CABLE = { width: CABLE_WIDTH, bend: 8, tightBend: 5, pitch: 5 } as const;
/** Heights of the cables lying in the tray, from the upper one. */
export const TRACK = { upper: 4.5, middle: 9.5, lower: 14.5 } as const;
/** Lines end behind the cabinets, so a light goes out of sight before it goes out. */
export const COVERED = 9;
export const RACK_ENTRY = RACK_TOP + COVERED;
/** Distance of the outer cable entries from the middle of a rack; a bundle goes on from there with its pitch. */
export const ENTRY = 14;
/** Heights of the clips that hold vertical cables on the wall. */
export const CLIPS = [64, 108, 152, 196] as const;

export const rackMiddle = (name: ColumnName) => columnX(name) + COLUMN.width / 2;
