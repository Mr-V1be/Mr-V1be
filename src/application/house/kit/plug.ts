import type { Pipe } from "../../../domain/theme.js";
import type { Point } from "../layout.js";
import { PALETTE } from "./palette.js";
import { rect, solid } from "./shapes.js";

/** Every cable that brings something into a room is equally thick. */
export const CABLE_WIDTH = 3.2;

/**
 * The body that is held by the hand. The straight one lets the cable go on behind it; the angled one is for a place
 * where something stands close to the socket: its cable leaves downwards.
 */
const BODIES = {
  straight: { length: 7.5, height: 10 },
  angled: { length: 6, height: 11 },
} as const;
const BODY = { radius: 2.5, side: 2.5 } as const;
/** The metal nose goes on under the edge of the socket and inside of the body, so there is never a gap. */
const NOSE = { length: 2.5, height: 5, inside: 0.5 } as const;

export interface Plug {
  /** The back of the body, turned away from the socket. */
  readonly back: number;
  /** The middle of the body, where the cable ends; the plug is drawn over it. */
  readonly middle: number;
  readonly parts: readonly string[];
}

/** A plug in the mouth of a socket, in the colors of its pipe. The room is on the left of the socket. */
export function drawPlug(
  { x, y, pipe }: Point & { readonly pipe: Pipe },
  shape: keyof typeof BODIES = "straight",
): Plug {
  const { length, height } = BODIES[shape];
  const back = x - NOSE.length - length;
  const middle = back + length / 2;
  return {
    back,
    middle,
    parts: [
      rect(middle, y - NOSE.height / 2, x + NOSE.inside - middle, NOSE.height, PALETTE.metal),
      ...solid(
        { x: back, y: y - height / 2, width: length, height },
        { face: pipe.tube, side: pipe.shade },
        BODY.side,
        BODY.radius,
      ),
    ],
  };
}
