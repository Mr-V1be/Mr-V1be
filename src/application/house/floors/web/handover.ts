import type { SceneContext } from "../../kit/scene.js";
import { box, group } from "../../kit/shapes.js";
import { HIDDEN, SHOWN } from "../../kit/states.js";
import { becomes } from "../../kit/timeline.js";
import type { Rect } from "../../layout.js";
import { ACT, changeInAct } from "./story.js";

const SECONDS = { leave: 0.22, pause: 0.02, come: 0.22 } as const;
/** When the new part is fully seen, counted from the start. */
export const HANDOVER_SECONDS = SECONDS.leave + SECONDS.pause + SECONDS.come;

/**
 * One part of a page gives its place to another: the old one is gone before the new one comes, so they never shine
 * through each other.
 */
export function handOver(
  context: SceneContext,
  act: number,
  place: Rect,
  background: string,
  from: number,
  fresh: readonly string[],
): readonly string[] {
  const appear = (start: number, seconds: number) =>
    changeInAct(context, act, HIDDEN, [becomes(SHOWN, start, seconds)], ACT.siteAway);
  return [
    box(place, background, 0, { class: appear(from, SECONDS.leave), opacity: 0 }),
    group(fresh, { class: appear(from + SECONDS.leave + SECONDS.pause, SECONDS.come), opacity: 0 }),
  ];
}
