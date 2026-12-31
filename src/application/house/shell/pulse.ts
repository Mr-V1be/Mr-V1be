import type { ImageCanvas } from "../kit/image-canvas.js";
import { rect } from "../kit/shapes.js";
import { SHOWN, fade, pose } from "../kit/states.js";
import { Timeline, type Key } from "../kit/timeline.js";
import { floorHeight, type Layout, type Point } from "../layout.js";

/**
 * Every light passes one floor in this time and is followed by the next one, so all images hand lights over in step.
 */
export const PULSE_SECONDS = 6;
export const PULSE = { length: 12, width: 2.5 } as const;
/** How fast a lamp flares up and fades, in seconds. */
const LAMP = { rise: 0.09, fade: 0.96 } as const;

/** Lights of one kind in a pipe: requests of the house run down to the servers, answers run up to the rooms. */
export interface Flow {
  readonly direction: "down" | "up";
  /** Second at which a light comes over the edge of the image: over the upper one when it goes down. */
  readonly enters: number;
}

interface Pose extends Point {
  /** 90 in a level pipe. */
  readonly turn: number;
}

/** A point of a pipe: `at` is its distance along the pipe from the upper edge of the image. */
export interface Place extends Pose {
  readonly at: number;
}

/** Seconds that a light needs from the edge of the image to the distance `at`. */
export function timeTo(geometry: Layout, { direction }: Flow, at: number): number {
  const height = floorHeight(geometry);
  return ((direction === "down" ? at : height - at) / height) * PULSE_SECONDS;
}

function secondAt(geometry: Layout, flow: Flow, at: number): number {
  const second = flow.enters + timeTo(geometry, flow, at);
  return ((second % PULSE_SECONDS) + PULSE_SECONDS) % PULSE_SECONDS;
}

/** Second at which a light that goes up sets off at the distance `at`; the next ones follow every `PULSE_SECONDS`. */
export function departureAt(geometry: Layout, enters: number, at: number): number {
  return secondAt(geometry, { direction: "up", enters }, at);
}

/** Second at which a light that goes down comes to the distance `at`; the next ones follow every `PULSE_SECONDS`. */
export function arrivalAt(geometry: Layout, enters: number, at: number): number {
  return secondAt(geometry, { direction: "down", enters }, at);
}

/** Every flow has a loop of its own, which turns over when a light comes over the edge. */
const play = ({ motion }: ImageCanvas, { enters }: Flow, keys: readonly Key[]) =>
  new Timeline(motion, { seconds: PULSE_SECONDS, easing: "linear" }).play(keys, { start: enters });

/** Moves a light through the places at the given seconds; before the first and after the last one it waits there. */
function drawMoving(
  canvas: ImageCanvas,
  color: string,
  flow: Flow,
  stops: readonly (readonly [second: number, place: Pose])[],
): string {
  const first = stops[0]?.[1];
  if (first === undefined) throw new Error("A light needs a way");
  const turns = stops.some(([, { turn }]) => turn !== first.turn);
  const keys = stops.map(([second, { x, y, turn }]): Key => {
    const moved = { x: x - first.x, y: y - first.y };
    return [second, pose(turns ? { ...moved, turn: turn - first.turn } : moved)];
  });
  const [width, height] = first.turn === 90 ? [PULSE.length, PULSE.width] : [PULSE.width, PULSE.length];
  return rect(first.x - width / 2, first.y - height / 2, width, height, color, PULSE.width / 2, {
    class: play(canvas, flow, keys),
  });
}

/** A light that runs along the whole visible part of a pipe. Something has to cover both ends of the way. */
export function drawLight(canvas: ImageCanvas, way: readonly Place[], flow: Flow, color: string): string {
  const stops = way.map((place) => [timeTo(canvas.geometry, flow, place.at), place] as const);
  return drawMoving(canvas, color, flow, flow.direction === "down" ? stops : stops.toReversed());
}

/**
 * The part of a light that turns at the valve: an answer leaves the pipe for the room, a request comes out of the room
 * and joins the pipe. `inside` is where the wall covers it. Also tells the second when the light is in the wall.
 */
export function drawBranchLight(
  canvas: ImageCanvas,
  valve: Point,
  inside: number,
  flow: Flow,
  color: string,
): { readonly markup: string; readonly second: number } {
  const passes = timeTo(canvas.geometry, flow, valve.y);
  const way = ((valve.x - inside) / floorHeight(canvas.geometry)) * PULSE_SECONDS;
  const second = flow.direction === "up" ? passes + way : passes - way;
  const joint = [passes, { ...valve, turn: 90 }] as const;
  const wall = [second, { x: inside, y: valve.y, turn: 90 }] as const;
  const stops = flow.direction === "up" ? [joint, wall] : [wall, joint];
  return { markup: drawMoving(canvas, color, flow, stops), second };
}

/** A lamp that flares up at a second of its flow and fades slowly to the brightness it waits with. */
export function flaringLamp(canvas: ImageCanvas, second: number, flow: Flow, waiting = 0): string {
  const rest = fade(waiting);
  return play(canvas, flow, [
    [second, rest],
    [second + LAMP.rise, SHOWN],
    [second + LAMP.fade, rest],
  ]);
}
