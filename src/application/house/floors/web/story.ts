import type { SceneContext } from "../../kit/scene.js";
import { HIDDEN, SHOWN } from "../../kit/states.js";
import { Timeline, becomes, type Change, type Key } from "../../kit/timeline.js";
import type { LayoutName } from "../../layout.js";

/**
 * Two works take turns; every act lays new paper, finishes the blueprint on it, turns it into the site and uses the
 * site.
 */
export const ACT_SECONDS = 10;
const LOOP_SECONDS = ACT_SECONDS * 2;
/**
 * The page opens in the first act while the handle passes its place in the still picture: half a blueprint, half a
 * finished site. The pages of a phone are divided elsewhere, so there it passes that place a little later.
 */
const OPENING: Readonly<Record<LayoutName, number>> = { desktop: 4.1, phone: 4.135 };

/** Seconds from the start of an act. */
export const ACT = {
  curtainCloses: { from: 0, to: 1.6 },
  /** The handle has just passed the ledge, so the pencil never crosses it. */
  pencilTaken: 0.8,
  curtainOpens: { from: 3.2, to: 4.8 },
  /** The paper is off the screen here, so the blueprint is changed for the next one unseen. */
  paperAway: 5.1,
  cursorComes: { from: 5.4, to: 6.15 },
  click: 6.25,
  reply: 6.32,
  /** Paper of the next act covers the screen here, so the works are changed unseen. */
  siteComes: 2,
  siteAway: ACT_SECONDS + 2,
} as const;

const storyOf = ({ motion, layout }: SceneContext, seconds = LOOP_SECONDS): Timeline =>
  new Timeline(motion, { seconds, opening: OPENING[layout] });

/** Plays keys once per loop, counted from the start of the act. */
export function playInAct(context: SceneContext, act: number, keys: readonly Key[], easing?: string): string {
  return storyOf(context).play(keys, { start: act * ACT_SECONDS, ...(easing === undefined ? {} : { easing }) });
}

/**
 * Changes a part during its act and quietly puts it back as it was `before` at the second `reset`. Parts that do the
 * same one after another differ only in the seconds they come `later`, so all of them share one set of keys.
 */
export function changeInAct(
  context: SceneContext,
  act: number,
  before: string,
  changes: readonly Change[],
  reset: number,
  later = 0,
): string {
  return storyOf(context).change(before, [...changes, becomes(before, reset)], { start: act * ACT_SECONDS + later });
}

/** Seen from the first moment of its act to the given one, and never in the other act. */
export function untilSecond(context: SceneContext, act: number, second: number): string {
  return storyOf(context).change(SHOWN, [becomes(HIDDEN, second)], { start: act * ACT_SECONDS });
}

/** A part that does the same in every act. */
export function changeEveryAct(context: SceneContext, rest: string, changes: readonly Change[]): string {
  return storyOf(context, ACT_SECONDS).change(rest, changes);
}
