import { pose } from "../../kit/states.js";
import type { Key } from "../../kit/timeline.js";
import type { Point } from "../../layout.js";
import type { Sweep, TimedSweep } from "./draft.js";
import { AXIS, SCREEN, WINDOW_BOTTOM } from "./frame.js";
import { ACT } from "./story.js";

interface Pose extends Point {
  /** Direction from the tip to the other end, in degrees clockwise from the right. */
  readonly lean: number;
}

/** The pencil of this size rests in the middle of the ledge with its tip to the right. */
export const PENCIL = { length: 60, thick: 6.4 } as const;
export const REST: Pose = { x: AXIS + PENCIL.length / 2, y: WINDOW_BOTTOM - PENCIL.thick / 2, lean: 180 };
/** Just above the ledge: the pencil is lifted before it turns, and turned before it is laid down. */
const HOVER: Pose = { x: REST.x, y: REST.y - 24, lean: 165 };
const LIFT_SECONDS = 0.18;
/** Between two lines the pencil flies the longer the farther it goes, along a low arc. */
const FLIGHT = { unitsPerSecond: 340, least: 0.13, rise: { share: 0.18, most: 18 }, steps: 6 } as const;
/** Lines are drawn with the same easing as the marks that appear behind the tip. */
const EASED = "ease-in-out";

export interface Route {
  readonly sweeps: readonly TimedSweep[];
  /** For a linear movement: flights are sampled along their arcs, the rest eases by itself. */
  readonly keys: readonly Key[];
}

const at = ({ x, y, lean }: Pose) => pose({ x, y, turn: lean });

/** Where the pencil is at the start and at the end of a sweep. */
function ends({ area, toward, tip, lean }: Sweep): readonly [Pose, Pose] {
  const left = SCREEN.x + area.x;
  const top = SCREEN.y + area.y;
  const [across, down] = [SCREEN.x + tip, SCREEN.y + tip];
  const points = {
    right: [
      [left, down],
      [left + area.width, down],
    ],
    left: [
      [left + area.width, down],
      [left, down],
    ],
    down: [
      [across, top],
      [across, top + area.height],
    ],
  } as const;
  const [[fromX, fromY], [toX, toY]] = points[toward];
  return [
    { x: fromX, y: fromY, lean: lean[0] },
    { x: toX, y: toY, lean: lean[1] },
  ];
}

/** Starts and stops softly; returns the moment of landing and the points between the ends. */
function fly(from: Pose, to: Pose, start: number): { readonly landed: number; readonly keys: readonly Key[] } {
  const { unitsPerSecond, least, rise, steps } = FLIGHT;
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const seconds = Math.max(least, distance / unitsPerSecond);
  const height = Math.min(rise.most, distance * rise.share);
  const keys = Array.from({ length: steps - 1 }, (_, index): Key => {
    const time = (index + 1) / steps;
    const way = time * time * (3 - 2 * time);
    const between = (a: number, b: number) => a + (b - a) * way;
    return [
      start + seconds * time,
      at({
        x: between(from.x, to.x),
        y: between(from.y, to.y) - height * Math.sin(Math.PI * way),
        lean: between(from.lean, to.lean),
      }),
    ];
  });
  return { landed: start + seconds, keys };
}

/** The pencil leaves the ledge, leads every sweep of the blueprint and comes back. */
export function planRoute(sweeps: readonly Sweep[]): Route {
  const timed: TimedSweep[] = [];
  const keys: Key[] = [
    [0, at(REST)],
    [ACT.pencilTaken, at(REST), EASED],
  ];
  let clock = ACT.pencilTaken + LIFT_SECONDS;
  let place = HOVER;
  keys.push([clock, at(place)]);
  for (const sweep of sweeps) {
    const [first, last] = ends(sweep);
    const flight = fly(place, first, clock);
    clock = flight.landed + sweep.seconds;
    place = last;
    timed.push({ ...sweep, from: flight.landed, to: clock });
    keys.push(...flight.keys, [flight.landed, at(first), EASED], [clock, at(last)]);
  }
  const home = fly(place, HOVER, clock);
  keys.push(...home.keys, [home.landed, at(HOVER), EASED], [home.landed + LIFT_SECONDS, at(REST)]);
  return { sweeps: timed, keys };
}
