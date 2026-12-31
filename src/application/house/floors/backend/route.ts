import type { Point } from "./marks.js";

/** Largest distance between a moving thing and its exact place, and the same for its brightness. */
const TOLERANCE = { place: 0.4, shown: 0.05 } as const;
/** Longest step between two sampled points of a route. */
const STEP = 5;
const ARC_POINTS = 5;

export interface Route {
  /** The line itself for the `d` attribute. */
  readonly d: string;
  /** Points along the line with the distance from its start. */
  readonly samples: readonly { readonly x: number; readonly y: number; readonly at: number }[];
  readonly length: number;
}

/**
 * A line with right angles and round bends, the way cables and pipes are laid. `bends` holds one radius for every
 * corner.
 */
export function layRoute(points: readonly Point[], bends: readonly number[] = []): Route {
  const unit = ([ax, ay]: Point, [bx, by]: Point): Point => {
    const distance = Math.hypot(bx - ax, by - ay);
    return [(bx - ax) / distance, (by - ay) / distance];
  };
  const first = points[0];
  if (first === undefined) throw new Error("A route needs points");
  const track: Point[] = [first];
  const spot = (x: number, y: number) => `${x} ${y}`;
  let d = `M${spot(...first)}`;
  points.slice(1).forEach((corner, index) => {
    const before = points[index];
    const after = points[index + 2];
    if (before === undefined) return;
    if (after === undefined) {
      track.push(corner);
      d += `L${spot(...corner)}`;
      return;
    }
    const radius = bends[index] ?? 0;
    const [ax, ay] = unit(before, corner);
    const [bx, by] = unit(corner, after);
    const [cx, cy] = [corner[0] + (bx - ax) * radius, corner[1] + (by - ay) * radius];
    for (let step = 0; step <= ARC_POINTS; step++) {
      const angle = (Math.PI / 2) * (step / ARC_POINTS);
      track.push([
        cx - bx * radius * Math.cos(angle) + ax * radius * Math.sin(angle),
        cy - by * radius * Math.cos(angle) + ay * radius * Math.sin(angle),
      ]);
    }
    const sweep = ax * by - ay * bx > 0 ? 1 : 0;
    const enter = spot(corner[0] - ax * radius, corner[1] - ay * radius);
    const leave = spot(corner[0] + bx * radius, corner[1] + by * radius);
    d += `L${enter}A${radius} ${radius} 0 0 ${sweep} ${leave}`;
  });
  const samples = [{ x: first[0], y: first[1], at: 0 }];
  let length = 0;
  track.slice(1).forEach(([x, y], index) => {
    const [fromX, fromY] = track[index] ?? first;
    const distance = Math.hypot(x - fromX, y - fromY);
    const pieces = Math.max(1, Math.ceil(distance / STEP));
    for (let piece = 1; piece <= pieces; piece++) {
      const share = piece / pieces;
      samples.push({ x: fromX + (x - fromX) * share, y: fromY + (y - fromY) * share, at: length + distance * share });
    }
    length += distance;
  });
  return { d, samples, length };
}

/** Where a thing is at a second, and how visible it is. */
export interface Step {
  readonly second: number;
  readonly x: number;
  readonly y: number;
  readonly shown: number;
}

/** Leaves only the steps without which straight and even motion between the others would miss the exact place. */
export function thin(steps: readonly Step[]): readonly Step[] {
  const [first, last] = [steps[0], steps.at(-1)];
  if (first === undefined || last === undefined || steps.length < 3) return steps;
  const errorOf = (step: Step) => {
    const share = (step.second - first.second) / (last.second - first.second);
    const off = (from: number, to: number, exact: number) => from + (to - from) * share - exact;
    return Math.max(
      Math.hypot(off(first.x, last.x, step.x), off(first.y, last.y, step.y)) / TOLERANCE.place,
      Math.abs(off(first.shown, last.shown, step.shown)) / TOLERANCE.shown,
    );
  };
  const errors = steps.map(errorOf);
  const worst = Math.max(...errors);
  if (worst <= 1) return [first, last];
  const at = errors.indexOf(worst);
  return [...thin(steps.slice(0, at + 1)), ...thin(steps.slice(at)).slice(1)];
}
