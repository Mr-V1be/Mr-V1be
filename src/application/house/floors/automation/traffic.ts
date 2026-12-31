import { clipped } from "../../kit/clip.js";
import type { SceneContext } from "../../kit/scene.js";
import { group } from "../../kit/shapes.js";
import { shift } from "../../kit/states.js";
import type { Key } from "../../kit/timeline.js";
import { SCENE } from "../../layout.js";
import { SLOT_EDGE } from "./inlet.js";
import { FINISHED, INCOMING, place } from "./papers.js";
import { BELT_TOP, PITCH, STATION } from "./plan.js";
import { EASE, EVENT, STEP, ride, storyOf } from "./story.js";

/** Which step of its own journey a thing is making. In the last one it waits behind the wall for its next turn. */
export const ARRIVAL = { dropping: 0, queued: 1, inside: 2, away: 3 } as const;

/** Number `index` falls from the slot in the step `index`; the picture opens with the step 0. */
export const inPosition = (index: number): number => (INCOMING.length - index) % INCOMING.length;

/** So high that even the tallest thing is behind the wall. */
const BEHIND_WALL = SLOT_EDGE - BELT_TOP - 2;
/** How far the thing has come out of the slot before it falls by itself. */
const PUSHED = BEHIND_WALL + 26;
const BOUNCE = 2.4;

const POSES: Readonly<Record<number, readonly [number, number]>> = {
  [ARRIVAL.dropping]: [0, 0],
  [ARRIVAL.queued]: [PITCH, 0],
  [ARRIVAL.inside]: [PITCH * 2, 0],
  [ARRIVAL.away]: [0, BEHIND_WALL],
};

function incoming(context: SceneContext): readonly string[] {
  const story = storyOf(context, INCOMING.length);
  const queued = ARRIVAL.queued * STEP;
  const inside = ARRIVAL.inside * STEP;
  const keys: readonly Key[] = [
    [EVENT.push.from, shift(0, BEHIND_WALL), EASE.soft],
    [EVENT.push.to, shift(0, PUSHED), EASE.gravity],
    [EVENT.fall.to, shift(0), EASE.rise],
    [(EVENT.bounce.from + EVENT.bounce.to) / 2, shift(0, -BOUNCE), EASE.drop],
    [EVENT.bounce.to, shift(0)],
    [queued + EVENT.ride.from, shift(0), EASE.belt],
    [queued + EVENT.ride.to, shift(PITCH)],
    [inside + EVENT.ride.from, shift(PITCH), EASE.belt],
    [inside + EVENT.ride.to, shift(PITCH * 2), EASE.jump],
    [ARRIVAL.away * STEP, shift(0, BEHIND_WALL)],
  ];
  return INCOMING.map((paper, index) => {
    const pose = POSES[inPosition(index)] ?? [0, BEHIND_WALL];
    return group([place(paper, STATION.inlet, BELT_TOP)], {
      class: story.play(keys, { start: index * STEP }),
      transform: `translate(${pose[0]} ${pose[1]})`,
    });
  });
}

/**
 * All documents that come out are the same, so two of them are enough for an endless row: one leaves the machine, the
 * other goes to the archive and covers the one that stands there. After the step the picture is the same as before it.
 */
function finished(context: SceneContext): readonly string[] {
  return [
    place(FINISHED, STATION.archive, BELT_TOP),
    group([place(FINISHED, STATION.machine, BELT_TOP), place(FINISHED, STATION.ready, BELT_TOP)], {
      class: ride(context, shift(0), shift(PITCH)),
    }),
  ];
}

export function drawTraffic(context: SceneContext): readonly string[] {
  const inSight = { x: 0, y: SLOT_EDGE, width: SCENE.width, height: SCENE.height - SLOT_EDGE };
  return [clipped(context, inSight, incoming(context)), ...finished(context)];
}
