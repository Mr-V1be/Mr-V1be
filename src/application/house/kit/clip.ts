import { el } from "../../svg-markup.js";
import type { Rect } from "../layout.js";
import type { SceneContext } from "./scene.js";
import { group } from "./shapes.js";

/** Path data, or a box with equal corners: browsers cut along a box more cleanly than along the same box as a path. */
export type Outline = string | (Rect & { readonly radius?: number });

/** Shows a drawing only inside of the outline. */
export function clipped(context: SceneContext, outline: Outline, children: readonly string[]): string {
  const id = context.id();
  context.define(el("clipPath", { id }, [drawOutline(outline)]));
  return group(children, { "clip-path": `url(#${id})` });
}

function drawOutline(outline: Outline): string {
  if (typeof outline === "string") return el("path", { d: outline });
  const { x, y, width, height, radius } = outline;
  return el("rect", { x, y, width, height, rx: radius });
}

interface SlidingWindow {
  /** The window where it stands in the still picture. */
  readonly outline: Outline;
  /** Makes the loop of the window for 1 and the opposite loop for -1. */
  readonly slide: (direction: 1 | -1) => string;
  /** Rides on the window and lies over the drawing. */
  readonly edge?: readonly string[];
}

/**
 * The window moves and the drawing inside goes back by the same way, so it seems to stand still while its edge wipes it
 * in or away.
 */
export function slidingWindow(
  context: SceneContext,
  { outline, slide, edge = [] }: SlidingWindow,
  children: readonly string[],
): string {
  return group([clipped(context, outline, [group(children, { class: slide(-1) })]), ...edge], { class: slide(1) });
}
