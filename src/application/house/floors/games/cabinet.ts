import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, group, path, rect, stroke } from "../../kit/shapes.js";
import { SCENE } from "../../layout.js";
import { PLASTIC, WOOD } from "./palette.js";

const TOP = { y: 160, height: 8, edge: 3 } as const;
const BOARD = 8;
const FEET = { height: 6, width: 14, inset: 20 } as const;
const COUNT = 3;

/** Three equal niches between equal boards; everything in them stands on the bottom board. */
const BOTTOM = SCENE.height - FEET.height - BOARD;
const NICHE = {
  y: TOP.y + TOP.height,
  width: (SCENE.width - BOARD * (COUNT + 1)) / COUNT,
  height: BOTTOM - TOP.y - TOP.height,
} as const;
const nicheX = (n: number): number => BOARD + n * (NICHE.width + BOARD);

export const SHELF = {
  /** The table top the monitors stand on. */
  top: TOP.y,
  /** What the things in the niches stand on. */
  floor: BOTTOM,
  axis: (n: number): number => nicheX(n) + NICHE.width / 2,
  /** The left side of a niche. */
  board: nicheX,
} as const;

const LIGHT = { day: "#4A3190", night: "#FFD98A", glow: "#482D96", height: 2.4, inset: 10 } as const;

export function drawCabinet(context: SceneContext): string[] {
  const night = context.theme === "dark";
  const niches = Array.from({ length: COUNT }, (_, n) => nicheX(n));
  return [
    ...[FEET.inset, SCENE.width - FEET.inset - FEET.width].map((x) =>
      rect(x, SCENE.height - FEET.height, FEET.width, FEET.height, WOOD.foot),
    ),
    rect(0, TOP.y + TOP.height - 2, SCENE.width, BOTTOM + BOARD - TOP.y - TOP.height + 2, WOOD.body, 3),
    ...niches.map((x) => rect(x, NICHE.y, NICHE.width, NICHE.height, night ? LIGHT.glow : WOOD.back)),
    // A strip of light under the top is switched on in the evening.
    ...niches.map((x) =>
      rect(x + LIGHT.inset, NICHE.y, NICHE.width - LIGHT.inset * 2, LIGHT.height, night ? LIGHT.night : LIGHT.day),
    ),
    rect(0, TOP.y, SCENE.width, TOP.height, WOOD.top, 3),
    rect(0, TOP.y + TOP.height - TOP.edge, SCENE.width, TOP.edge, WOOD.edge, 1.5),
  ];
}

const BUSH = { width: 3.4, height: 9, radius: 1.4 } as const;

/**
 * The first board between the niches, once more, over the cord that goes through it: the hole has a bush on both sides.
 */
export function drawPassage(y: number): string[] {
  const x = nicheX(1) - BOARD;
  const bush = (left: number): string =>
    rect(left, y - BUSH.height / 2, BUSH.width, BUSH.height, WOOD.top, BUSH.radius);
  return [bush(x - BUSH.width + 1), bush(x + BOARD - 1), rect(x, NICHE.y, BOARD, NICHE.height, WOOD.body)];
}

const VIOLET = { dark: "#7C5BD0", light: "#B9A5F0" } as const;
/** Boxes of games: width, height, colour of the back and of its label. */
const BOXES = [
  [11, 44, VIOLET.dark, VIOLET.light],
  [9, 44, PALETTE.orange, "#FFD0A8"],
  [11, 44, PLASTIC.dark, VIOLET.dark],
  [13, 38, PALETTE.blue, "#C3DFFF"],
  [9, 38, PLASTIC.dark, VIOLET.dark],
  [11, 44, "#EFE6D2", VIOLET.light],
  [9, 44, VIOLET.dark, VIOLET.light],
  [13, 38, PALETTE.green, "#C2F2DF"],
] as const;

export function drawBoxes(): string {
  const width = BOXES.reduce((sum, [wide]) => sum + wide, 0) + BOXES.length - 1;
  let x = SHELF.axis(2) - width / 2;
  return group(
    BOXES.flatMap(([wide, high, color, label]) => {
      const y = SHELF.floor - high;
      const parts = [
        rect(x, y, wide, high, color, 1.4),
        rect(x + 2.5, y + 6, wide - 5, 13, label, 1),
        rect(x + 2.5, y + high - 7, wide - 5, 2, label, 1),
      ];
      x += wide + 1;
      return parts;
    }),
  );
}

const MONITOR = {
  bezel: 5,
  chin: 8,
  radius: 9,
  shell: "#140D2C",
  rim: "#2B1D55",
  stand: "#1F1543",
  neck: 26,
  foot: 68,
  footHeight: 3.5,
  lamp: PALETTE.green,
} as const;

/** Both monitors are the same: the screen lies at 0, 0 and the foot stands on the table. */
export function drawMonitor(width: number, height: number, top: number): string {
  const middle = width / 2;
  const table = SHELF.top - top;
  const bottom = height + MONITOR.chin;
  return group([
    rect(middle - MONITOR.neck / 2, bottom - 2, MONITOR.neck, table - bottom, MONITOR.stand),
    path(
      `M${middle - MONITOR.foot / 2} ${table}v${-MONITOR.footHeight + 2}q0 -2 2 -2` +
        `h${MONITOR.foot - 4}q2 0 2 2v${MONITOR.footHeight - 2}z`,
      MONITOR.shell,
    ),
    rect(
      -MONITOR.bezel,
      -MONITOR.bezel,
      width + MONITOR.bezel * 2,
      height + MONITOR.bezel + MONITOR.chin,
      MONITOR.shell,
      MONITOR.radius,
    ),
    stroke(`M${middle - 9} ${height + MONITOR.chin / 2}h18`, MONITOR.rim, 2),
    circle(width - 4, height + MONITOR.chin / 2, 1.6, MONITOR.lamp),
  ]);
}

/** From the glass to the outer edge of a monitor, on its left and on its right. */
export const BEZEL = MONITOR.bezel;
