import { square } from "../../../kit/outlines.js";
import type { Sweep } from "../draft.js";
import { SCREEN } from "../frame.js";
import type { Marks } from "../ink.js";
import {
  BOARD,
  DECK,
  DOOR,
  DOOR_GLASS,
  EAVES,
  ENTRANCE,
  LEVEL,
  PICTURE,
  PIER,
  SLAB,
  STEPS,
  WALL,
  WINDOWS,
  roofOutline,
  seams,
} from "./plan.js";

function roofMarks(): Marks {
  return { frame: [roofOutline(), square(EAVES)], fine: seams() };
}

/**
 * Every second joint of the facade: the row above the openings and the piers between them, except where a lamp or a
 * bush hangs over it.
 */
function boardMarks(): readonly string[] {
  const { axes, lamp, bush } = ENTRANCE;
  const piers = [WALL.x, ...[...WINDOWS, DOOR].map(({ x, width }) => x + width)];
  const rows = Array.from(
    { length: (LEVEL.floor - LEVEL.opening) / BOARD / 2 },
    (_, index) => LEVEL.opening + BOARD * (index * 2 + 1),
  );
  const covered = (x: number, y: number) =>
    axes.includes(x + PIER / 2) && ((y > lamp.top && y < lamp.top + lamp.height) || y > bush.y - bush.radius);
  return [
    `M${WALL.x} ${LEVEL.opening - BOARD}h${WALL.width}`,
    ...rows.flatMap((y) => piers.filter((x) => !covered(x, y)).map((x) => `M${x} ${y}h${PIER}`)),
  ];
}

function entranceMarks(): readonly string[] {
  const { axes, lamp, bush, pot } = ENTRANCE;
  return axes.flatMap((x) => [
    square({ x: x - lamp.width / 2, y: lamp.top, width: lamp.width, height: lamp.height }),
    `M${x - 2.24} ${LEVEL.floor - 5.4}a${bush.radius} ${bush.radius} 0 1 1 4.48 0`,
    pot(x),
  ]);
}

function wallMarks(): Marks {
  const wall = `M${WALL.x} ${WALL.y}V${LEVEL.floor}M${WALL.x + WALL.width} ${WALL.y}V${LEVEL.floor}`;
  const bars = WINDOWS.map(({ x, y, width, height }) => `M${x + width / 2} ${y}v${height}`);
  return {
    frame: [wall, ...WINDOWS.map(square), ...bars, square(DOOR)],
    fine: [...boardMarks(), ...entranceMarks(), square(DOOR_GLASS)],
  };
}

/** The lawn, the path and the deck the house will stand on. */
export function plotMarks(): Marks {
  const end = STEPS.x + STEPS.width;
  const steps = Array.from(
    { length: STEPS.count - 1 },
    (_, index) => `M${STEPS.x} ${DECK.y + (index + 2) * STEPS.height}h${STEPS.width}`,
  );
  const under = [DECK.x + 2, DECK.x + DECK.width - 2].map((x) => `M${x} ${DECK.y + DECK.height}V${LEVEL.ground}`);
  const ground = `M0 ${LEVEL.ground}H${STEPS.x}M${end} ${LEVEL.ground}H${PICTURE.width}`;
  const path = [STEPS.x, end].map((x) => `M${x} ${DECK.y + DECK.height}V${SCREEN.height}`);
  const slabs = Array.from(
    { length: SLAB.count - 1 },
    (_, index) => `M${STEPS.x} ${LEVEL.ground + (index + 1) * SLAB.step + SLAB.gap / 2}h${STEPS.width}`,
  );
  return { frame: [square(DECK), ...steps, ...under, ground, ...path], fine: slabs };
}

const TOP = LEVEL.ridge - 2;
/** The house from the deck up. */
export const sweeps: readonly Sweep[] = [
  {
    area: { x: WALL.x - 2, y: LEVEL.wall, width: WALL.width + 4, height: WALL.height + 1 },
    toward: "right",
    seconds: 0.65,
    tip: LEVEL.floor,
    lean: [85, 130],
    marks: wallMarks(),
  },
  {
    area: { x: EAVES.x - 1, y: TOP, width: EAVES.width + 2, height: LEVEL.wall + 1 - TOP },
    toward: "left",
    seconds: 0.65,
    tip: LEVEL.ridge,
    lean: [110, 85],
    marks: roofMarks(),
  },
];
