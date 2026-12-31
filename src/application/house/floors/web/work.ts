import type { SceneContext } from "../../kit/scene.js";
import type { Sweep } from "./draft.js";
import type { Marks } from "./ink.js";

/** One finished job: its blueprint and the site itself. Both are drawn in the space of the screen, 382 × 180. */
export interface Work {
  readonly images: readonly string[];
  /** The part of the blueprint that is already on the sheet when it comes, so the screen is never blank. */
  readonly printed: Marks;
  readonly sweeps: readonly Sweep[];
  /** The site with everything that happens on it after the click. */
  site(context: SceneContext, act: number): readonly string[];
}
