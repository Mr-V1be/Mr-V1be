import { slidingWindow } from "../../kit/clip.js";
import type { SceneContext } from "../../kit/scene.js";
import { shift } from "../../kit/states.js";
import type { Key } from "../../kit/timeline.js";
import { storyOf } from "./story.js";

/** Where a window is at a second, counted from its place in the still picture, and how it goes on to the next place. */
export interface Place {
  readonly at: number;
  readonly x?: number;
  readonly y?: number;
  readonly easing?: string;
}

/** A window that goes from place to place over a standing drawing; `edge` rides on it. */
export function drawWindow(
  context: SceneContext,
  outline: string,
  places: readonly Place[],
  content: readonly string[],
  edge: readonly string[] = [],
): string {
  const slide = (sign: 1 | -1) =>
    storyOf(context).play(
      places.map(({ at, x = 0, y = 0, easing }): Key => {
        const css = shift(x * sign, y * sign);
        return easing === undefined ? [at, css] : [at, css, easing];
      }),
    );
  return slidingWindow(context, { outline, slide, edge }, content);
}
