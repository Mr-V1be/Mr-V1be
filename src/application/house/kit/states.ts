import { num } from "../../svg-markup.js";
import type { Motion } from "./motion.js";

interface Pose {
  readonly x?: number;
  readonly y?: number;
  readonly turn?: number;
  readonly scale?: number;
}

/** A scale that is off by a thousandth is seen on a wide part. */
const SCALE_DECIMALS = 4;

/**
 * What is true for a moving part at one moment, for the keyframes. Only `transform` and `opacity` are here: everything
 * else makes the browser lay the picture out again. States of both kinds are joined with a semicolon.
 */
export const shift = (x: number, y = 0): string => pose({ x, y });
export const turn = (degrees: number): string => `transform:${rotate(degrees)}`;
export const zoom = (scale: number): string => `transform:${resize(scale)}`;
/** Grows or sinks along y only. */
export const stretch = (scale: number): string => `transform:scaleY(${num(scale, SCALE_DECIMALS)})`;
export const fade = (opacity: number): string => `opacity:${num(opacity)}`;

/**
 * A part that is moved and also turned or scaled. All keys of one loop name the same things, or the browser cannot
 * blend them.
 */
export function pose({ x = 0, y = 0, turn: degrees, scale }: Pose): string {
  return [
    `transform:translate(${length(x)},${length(y)})`,
    ...(degrees === undefined ? [] : [rotate(degrees)]),
    ...(scale === undefined ? [] : [resize(scale)]),
  ].join(" ");
}

export const HIDDEN = fade(0);
export const SHOWN = fade(1);

const rotate = (degrees: number) => `rotate(${num(degrees)}deg)`;
const resize = (scale: number) => `scale(${num(scale, SCALE_DECIMALS)})`;

function length(value: number): string {
  const digits = num(value);
  return digits === "0" ? digits : `${digits}px`;
}

interface Breath {
  readonly seconds?: number;
  /** Opacity halfway through the breath. */
  readonly low?: number;
  readonly delay?: number;
}

/** The calm pulse of a lamp that is on. */
export function breathe(motion: Motion, { seconds = 2.4, low = 0.35, delay = 0 }: Breath = {}): string {
  return motion.loop({ 0: SHOWN, 50: fade(low), 100: SHOWN }, { seconds, delay });
}
