import { clipped } from "../../kit/clip.js";
import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { FLAT_ENDS, group, path, rect, stroke } from "../../kit/shapes.js";
import { stretch, turn } from "../../kit/states.js";
import { CALM } from "./story.js";

const FUR = { body: PALETTE.orange, shade: "#DB6B24", eye: "#8A3F14" } as const;
const BODY = "M2.1 0C1.4 -4 .9 -10.4 2.6 -14.4C6 -21.4 14 -25 22 -24.6C31 -24.2 37 -20 44 -14V0Z";
const PAW = "M34 0V-4.6H65.6C68.8 -4.6 68.8 0 65.6 0Z";
const STRIPES =
  "M10.6 -26H15.6C15.8 -21 15 -18 12.6 -15.6C13 -19.6 12.6 -22.6 10.6 -26ZM18.6 -27H23.8" +
  "C24.4 -21.6 23.6 -18.4 21.4 -15.6C21.6 -20 21 -23.4 18.6 -27ZM27 -26H32" +
  "C32.8 -21 32 -17.8 30 -15C30 -19.4 29.4 -22.6 27 -26Z";
const THIGH = "M11.4 0C8.6 -9.6 16 -14.6 22.6 -11.4C26.8 -9.4 28.6 -5 27.6 0";
/** The head around its own center; it lies on the paw a little askew. */
const HEAD = {
  place: "translate(49.5 -11.6) rotate(7)",
  shadow: "translate(47.9 -10.6) rotate(7)",
  shape:
    "M-14.8 1.2C-14.8 -.6 -14.5 -2.2 -13.9 -3.6L-11.6 -14.6C-11.3 -16 -9.9 -16.3 -9 -15.3" +
    "L-4.2 -10.3C-1.6 -11 1.6 -11 4.2 -10.3L9 -15.3C9.9 -16.3 11.3 -16 11.6 -14.6L13.9 -3.6" +
    "C14.5 -2.2 14.8 -.6 14.8 1.2C14.8 6.6 8.4 9.2 0 9.2C-8.4 9.2 -14.8 6.6 -14.8 1.2Z",
  ears: "M-11.2 -6L-10 -12L-6.4 -8.4ZM11.2 -6L10 -12L6.4 -8.4Z",
  eyes: "M-8.2 .8Q-6 2.5 -3.8 .8M3.8 .8Q6 2.5 8.2 .8",
} as const;
/**
 * The tail hangs over the edge. Its pieces continue each other and turn around their upper ends, the lower the wider.
 */
const TAIL = {
  width: 5,
  pieces: [
    { from: [4.4, -3], curve: "C4.6 -.5 4.8 2 4.9 4.5", swing: 2.5 },
    { from: [4.9, 4.5], curve: "C5 6.5 5.1 8.5 4.9 10.5", swing: 3 },
    { from: [4.9, 10.5], curve: "C4.7 12.7 4.3 14.6 3.2 16", swing: 5 },
    { from: [3.2, 16], curve: "C1.4 18.6 -1.2 19.4 -3 18.4", swing: 6 },
  ],
} as const;
const SLEEP = { seconds: CALM, breath: 1.035, lag: 0.35 } as const;
const REACH = 30;

/**
 * A transparent square whose center becomes the pivot, because parts turn and stretch around the center of their box.
 * It has to cover everything that moves with the part, the squares of nested parts included.
 */
function pivot([x, y]: readonly [number, number], reach: number = REACH): string {
  return rect(x - reach, y - reach, reach * 2, reach * 2, "none");
}

function drawTail({ motion }: SceneContext): string {
  return TAIL.pieces.reduceRight<string>((lower, { from, curve, swing }, index) => {
    const sway = motion.loop(
      { 0: turn(swing), 50: turn(-swing), 100: turn(swing) },
      { seconds: SLEEP.seconds, delay: index * SLEEP.lag - SLEEP.seconds },
    );
    return group(
      [
        pivot(from, REACH * (TAIL.pieces.length - index)),
        stroke(`M${from[0]} ${from[1]}${curve}`, FUR.body, TAIL.width),
        lower,
      ],
      { class: sway },
    );
  }, "");
}

/** Sleeps on y = 0; the tail hangs below it. */
export function drawCat(context: SceneContext, x: number, y: number, scale: number): string {
  const breath = context.motion.loop(
    { 0: stretch(1), 45: stretch(SLEEP.breath), 100: stretch(1) },
    { seconds: SLEEP.seconds },
  );
  return group(
    [
      drawTail(context),
      group(
        [
          pivot([REACH, 0]),
          path(BODY + PAW, FUR.body),
          clipped(context, BODY + PAW, [
            path(STRIPES, FUR.shade),
            path(HEAD.shape, FUR.shade, { transform: HEAD.shadow }),
          ]),
          stroke(THIGH, FUR.shade, 1.5, FLAT_ENDS),
        ],
        { class: breath },
      ),
      group([path(HEAD.shape, FUR.body), path(HEAD.ears, FUR.shade), stroke(HEAD.eyes, FUR.eye, 1.2)], {
        transform: HEAD.place,
      }),
    ],
    { transform: `translate(${x} ${y}) scale(${scale})` },
  );
}
