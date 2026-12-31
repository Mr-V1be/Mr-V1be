import { clipped } from "../../kit/clip.js";
import { rounded } from "../../kit/outlines.js";
import { reuse } from "../../kit/reuse.js";
import type { SceneContext } from "../../kit/scene.js";
import { group, path, rect } from "../../kit/shapes.js";
import { shift } from "../../kit/states.js";
import type { Key } from "../../kit/timeline.js";
import { SCENE } from "../../layout.js";
import { FINISHED } from "./papers.js";
import { BELT_TOP, COLOR, FLOOR, STATION } from "./plan.js";
import { EASE, EVENT, STEP, storyOf } from "./story.js";

const WIDTH = (SCENE.width - STATION.archive) * 2;
const FRONT = { y: BELT_TOP - 20, lip: 4, radius: 4 } as const;
export const ARCHIVE_LEFT = STATION.archive - WIDTH / 2;
/** The back wall is higher than the front, so the documents stand between two boards. */
const BACK_TOP = FRONT.y - 10;

/** Sheets that came earlier look out from behind the last one. */
const PILE = [
  { rise: 5, color: COLOR.paperShade },
  { rise: 2.5, color: COLOR.paperDim },
] as const;

const LABEL = { width: 24, height: 8 } as const;
const HANDLE = { width: 24, height: 4 } as const;

const DIGIT = {
  style: { role: "display", size: 16 },
  capital: 0.728,
  wheels: 3,
  width: 13.5,
  gap: 1.5,
  height: 19,
} as const;
/** What the counter shows when the picture opens. */
const COUNTED = 247;
const COUNTER_Y = FRONT.y + 10;

/** A real counter: the wheel of tens moves when the wheel of ones passes nine, and so on. */
function wheelLoop(context: SceneContext, position: number): string {
  const every = 10 ** position;
  const steps = 10 * every;
  const at = (digit: number) => shift(0, -digit * DIGIT.height);
  const keys = Array.from({ length: 10 }, (_, digit): readonly Key[] => {
    // The count grows in the first step after the wheel below has come to nine.
    const start = ((digit + 1) * every - 1) * STEP;
    return [
      [start + EVENT.count.from, at(digit), EASE.soft],
      [start + EVENT.count.to, at(digit + 1)],
    ];
  }).flat();
  return storyOf(context, steps).play(keys, { start: -(COUNTED % steps) * STEP });
}

function counter(context: SceneContext): string {
  const digits = Array.from({ length: 11 }, (_, index) =>
    context.text(
      String(index % 10),
      0,
      (index + 0.5) * DIGIT.height + (DIGIT.style.size * DIGIT.capital) / 2,
      DIGIT.style,
      COLOR.paper,
      "middle",
    ),
  );
  const strip = reuse(context, group(digits));
  const total = DIGIT.wheels * DIGIT.width + (DIGIT.wheels - 1) * DIGIT.gap;
  const windows = Array.from(
    { length: DIGIT.wheels },
    (_, index) => STATION.archive - total / 2 + index * (DIGIT.width + DIGIT.gap),
  );
  const holes = windows.map((x) => rounded({ x, y: COUNTER_Y, width: DIGIT.width, height: DIGIT.height }, 2));
  return group([
    rect(STATION.archive - total / 2 - 2.5, COUNTER_Y - 2.5, total + 5, DIGIT.height + 5, COLOR.recess, 3.5),
    ...windows.map((x) => rect(x, COUNTER_Y, DIGIT.width, DIGIT.height, COLOR.panel, 2)),
    clipped(
      context,
      holes.join(""),
      windows.map((x, index) => {
        const position = DIGIT.wheels - 1 - index;
        const digit = Math.floor(COUNTED / 10 ** position) % 10;
        return group(
          [
            group([strip()], {
              class: wheelLoop(context, position),
              transform: `translate(0 ${-digit * DIGIT.height})`,
            }),
          ],
          { transform: `translate(${x + DIGIT.width / 2} ${COUNTER_Y})` },
        );
      }),
    ),
  ]);
}

export function drawArchiveBack(): string {
  return group([
    rect(ARCHIVE_LEFT, BACK_TOP, WIDTH, FLOOR - BACK_TOP, COLOR.recess, FRONT.radius),
    ...PILE.map(({ rise, color }) =>
      rect(
        STATION.archive - FINISHED.width / 2,
        BELT_TOP - FINISHED.height - rise,
        FINISHED.width,
        FINISHED.height,
        color,
        3,
      ),
    ),
  ]);
}

/** The documents arrive through the open left side and stay behind the front. */
export function drawArchiveFront(context: SceneContext): string {
  const drawer = { y: COUNTER_Y + DIGIT.height + 8, height: FLOOR - 6 - (COUNTER_Y + DIGIT.height + 8) } as const;
  return group([
    path(rounded({ x: ARCHIVE_LEFT, y: FRONT.y, width: WIDTH, height: FLOOR - FRONT.y }, [0, 0, 2, 2]), COLOR.body),
    rect(ARCHIVE_LEFT, FRONT.y, WIDTH, FRONT.lip, COLOR.copper),
    counter(context),
    rect(ARCHIVE_LEFT + 5, drawer.y, WIDTH - 10, drawer.height, COLOR.panel, 3),
    rect(STATION.archive - LABEL.width / 2, drawer.y + 6, LABEL.width, LABEL.height, COLOR.paperDim, 1.5),
    rect(
      STATION.archive - LABEL.width / 2 + 4,
      drawer.y + 6 + LABEL.height / 2 - 1.1,
      LABEL.width - 8,
      2.2,
      COLOR.paperLine,
      1.1,
    ),
    rect(
      STATION.archive - HANDLE.width / 2,
      drawer.y + drawer.height - 11,
      HANDLE.width,
      HANDLE.height,
      COLOR.metal,
      2,
    ),
  ]);
}
