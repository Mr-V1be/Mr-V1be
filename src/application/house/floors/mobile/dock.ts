import type { Attributes } from "../../../svg-markup.js";
import { rounded } from "../../kit/outlines.js";
import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, group, path, rect } from "../../kit/shapes.js";
import { breathe } from "../../kit/states.js";
import { SCENE, sceneOrigin, type Rect } from "../../layout.js";

/** Tones of the wall: the dock belongs to the room, the phones stand out on it. */
export const DOCK_COLORS = {
  edge: "#57B7B1",
  front: "#2E8885",
  shade: "#0F3C3F",
  lampOff: "#2C5C5E",
  charge: PALETTE.green,
  skirting: "#195E61",
  skirtingEdge: "#2A7C7E",
} as const;
const FOOT = { width: 40, height: 4 } as const;
const BOARD = { height: 13, radius: 3, edge: 2 } as const;
/** The raised part in front of a phone that keeps its lower edge in place. */
const LIP = { width: 48, height: 4, radius: 3 } as const;
const LAMP = { count: 4, step: 6, radius: 1.5 } as const;
const PANEL = { width: 28, height: 6 } as const;
/** Around a lit lamp when it is dark outside. */
const HALO = { radius: 2.7, opacity: 0.28 } as const;
/** The next lamp starts dim and lights up. */
const BREATH = { seconds: 3, low: 0.15, delay: -1.5 } as const;
const SKIRTING = { height: 7, edge: 1 } as const;

const BOARD_BOTTOM = SCENE.height - FOOT.height;
/** The phones stand on this line. */
export const DOCK_TOP = BOARD_BOTTOM - BOARD.height;

export interface Seat {
  readonly middle: number;
  /** Lamps that are lit; the next one breathes while the phone is charging. */
  readonly charge: number;
}

/** A plate with rounded upper corners and a flat lower side. */
function plate(x: number, y: number, width: number, height: number, radius: number, fill: string): string {
  return path(rounded({ x, y, width, height }, [radius, radius, 0, 0]), fill);
}

export function drawBoard(): string[] {
  return [
    rect(0, DOCK_TOP, SCENE.width, BOARD.height, DOCK_COLORS.edge, BOARD.radius),
    rect(0, DOCK_TOP + BOARD.edge, SCENE.width, BOARD.height - BOARD.edge, DOCK_COLORS.front, BOARD.radius),
  ];
}

/** Drawn over the phones: the lip in front of each one, its lamps and the foot of the dock below. */
export function drawSeat(context: SceneContext, { middle, charge }: Seat): string[] {
  const left = middle - LIP.width / 2;
  const top = DOCK_TOP - LIP.height;
  const row = (top + BOARD_BOTTOM) / 2 + 1;
  const night = context.theme === "dark";
  const lit = (x: number, more: Attributes = {}) =>
    group(
      [
        ...(night ? [circle(x, row, HALO.radius, DOCK_COLORS.charge, { opacity: HALO.opacity })] : []),
        circle(x, row, LAMP.radius, DOCK_COLORS.charge),
      ],
      more,
    );
  const lamps = Array.from({ length: LAMP.count }, (_, index) => {
    const x = middle + (index - (LAMP.count - 1) / 2) * LAMP.step;
    if (index < charge) return lit(x);
    const off = circle(x, row, LAMP.radius, DOCK_COLORS.lampOff);
    if (index > charge) return off;
    return off + lit(x, { class: breathe(context.motion, BREATH) });
  });
  return [
    rect(middle - FOOT.width / 2, BOARD_BOTTOM, FOOT.width, FOOT.height, DOCK_COLORS.shade),
    plate(left, top, LIP.width, LIP.height + BOARD.edge, LIP.radius, DOCK_COLORS.edge),
    plate(left, top + BOARD.edge, LIP.width, LIP.height + BOARD.edge, LIP.radius, DOCK_COLORS.front),
    rect(
      middle - PANEL.width / 2,
      row - PANEL.height / 2,
      PANEL.width,
      PANEL.height,
      DOCK_COLORS.shade,
      PANEL.height / 2,
    ),
    ...lamps,
  ];
}

/** The skirting board along the whole room. */
export function drawSkirting({ geometry }: SceneContext, room: Rect): string[] {
  const { scale } = geometry.scene;
  const floor = sceneOrigin(geometry).y + SCENE.height * scale;
  const top = floor - SKIRTING.height * scale;
  return [
    rect(room.x, top, room.width, floor - top, DOCK_COLORS.skirting),
    rect(room.x, top, room.width, SKIRTING.edge * scale, DOCK_COLORS.skirtingEdge),
  ];
}
