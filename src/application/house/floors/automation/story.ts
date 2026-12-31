import type { SceneContext } from "../../kit/scene.js";
import { Timeline } from "../../kit/timeline.js";

/** One step of the story in seconds: one event at a time, each caused by the one before it. */
export const STEP = 5;
export const EVENT = {
  /** The belt carries everything one pitch to the right. */
  ride: { from: 0, to: 1.5 },
  count: { from: 1.45, to: 1.85 },
  close: { from: 1.8, to: 2.05 },
  /** The last answer stays on the screen until the shutters close behind the next thing. */
  clear: { from: 1.9, to: 2.02 },
  recognise: { from: 2.06, to: 2.28 },
  read: { from: 2.35, to: 3.35 },
  ready: { from: 3.4, to: 3.55 },
  answer: { from: 3.55, to: 3.75 },
  push: { from: 3.8, to: 4.1 },
  fall: { from: 4.1, to: 4.38 },
  bounce: { from: 4.38, to: 4.6 },
  open: { from: 4.7, to: 4.95 },
} as const;

export const EASE = {
  belt: "cubic-bezier(.45,0,.55,1)",
  soft: "cubic-bezier(.4,0,.2,1)",
  gravity: "cubic-bezier(.45,0,.9,.6)",
  rise: "cubic-bezier(.2,.6,.5,1)",
  drop: "ease-in",
  even: "linear",
  /** Keeps the value and jumps at the next key: for things that move back while nobody can see them. */
  jump: "step-end",
} as const;

/** A story of some steps of the belt; most parts go through the same one in every step. */
export const storyOf = ({ motion }: SceneContext, steps = 1): Timeline =>
  new Timeline(motion, { seconds: steps * STEP, easing: EASE.even });

/** A part that changes with every step of the belt and then stands: the end of the step looks like its beginning. */
export function ride(context: SceneContext, from: string, to: string): string {
  return storyOf(context).play([
    [EVENT.ride.from, from, EASE.belt],
    [EVENT.ride.to, to],
  ]);
}
