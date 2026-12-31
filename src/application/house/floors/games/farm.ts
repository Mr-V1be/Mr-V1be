import { clipped } from "../../kit/clip.js";
import { square } from "../../kit/outlines.js";
import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { group, rect } from "../../kit/shapes.js";
import { HIDDEN, SHOWN, shift } from "../../kit/states.js";
import type { Key, Span } from "../../kit/timeline.js";
import { drawSprite, FARM } from "./pictures.js";
import { drawPrototype } from "./prototype.js";
import { drawSketch } from "./sketch.js";
import { COVERED, JUMPS, SCREEN, STORY, storyOf } from "./story.js";
import { drawWindow } from "./window.js";

/** Order of the frames on the sheet of the actors. */
const FRAMES = [
  "aRest",
  "aPull",
  "aHeave",
  "bRest",
  "bPull",
  "bHeave",
  "cRest",
  "cPull",
  "cHeave",
  "up",
  "top",
  "out",
  "hop",
] as const;
type Frame = (typeof FRAMES)[number];
const CELL = { width: 153, height: 114 } as const;

/** The groove of the bar in the corner of the game's screen. */
const BAR = {
  x: 112,
  y: 11,
  width: 54,
  height: 5,
  rows: ["#FFF0A6", "#FFD23F", "#FFC53A", "#F2AE2E", "#D98A2B"],
} as const;
const COIN = { x: 100, y: 9 } as const;
const { pulls: PULLS, release } = STORY;

function acting(): readonly Key[] {
  const at = (name: Frame): string => shift(0, -FRAMES.indexOf(name) * CELL.height);
  // Two short tugs for every press, the last one tears the turnip out.
  const [first, second, third] = PULLS;
  const acts: readonly (readonly [start: number, act: readonly (readonly [after: number, name: Frame])[]])[] = [
    [
      first,
      [
        [0.05, "aPull"],
        [0.18, "aHeave"],
        [0.32, "aPull"],
        [0.4, "aHeave"],
        [0.65, "bRest"],
      ],
    ],
    [
      second,
      [
        [0.05, "bPull"],
        [0.18, "bHeave"],
        [0.32, "bPull"],
        [0.4, "bHeave"],
        [0.65, "cRest"],
      ],
    ],
    [
      third,
      [
        [0.05, "cPull"],
        [0.18, "cHeave"],
        [0.32, "cPull"],
      ],
    ],
    [
      release,
      [
        [0, "up"],
        [0.1, "top"],
        [0.24, "up"],
        [0.34, "out"],
        [0.56, "hop"],
        [0.78, "out"],
        [1, "hop"],
        [1.22, "out"],
      ],
    ],
  ];
  return [
    [0, at("aRest")],
    ...acts.flatMap(([start, act]) => act.map(([after, name]): Key => [start + after, at(name)])),
    [COVERED, at("aRest")],
  ];
}

function drawActors(context: SceneContext): string {
  const { box } = FARM.actors;
  // Without motion the sheet stands on the frame where the turnip is already out.
  const still = `translate(0 ${-FRAMES.indexOf("out") * CELL.height})`;
  const sheet = group([drawSprite(context, FARM.actors)], {
    class: storyOf(context).play(acting(), JUMPS),
    transform: still,
  });
  return clipped(context, { ...box, ...CELL }, [sheet]);
}

function drawBar(context: SceneContext): string {
  const { x, y, width, height, rows } = BAR;
  const third = width / PULLS.length;
  const filling = PULLS.flatMap((press, n): Key[] => [
    [press + 0.18, shift(third * n - width), "ease-out"],
    [press + 0.45, shift(third * (n + 1) - width), "step-end"],
  ]);
  const fills = storyOf(context).play([...filling, [COVERED, shift(-width)]]);
  const bar = group(
    rows.map((color, n) => rect(x, y + n, width, 1, color)),
    { class: fills },
  );
  return clipped(context, { x, y, width, height }, [bar]);
}

/** A number rises from the turnip and melts away. */
function drawNumbers(context: SceneContext): string[] {
  const rise = (moments: readonly { at: number; x: number; y: number }[]): string =>
    storyOf(context).play(
      moments.flatMap(({ at, x, y }): Key[] => [
        [at - 0.01, `${HIDDEN};${shift(x, y)}`],
        [at, `${SHOWN};${shift(x, y)}`, "ease-out"],
        [at + 0.6, `${SHOWN};${shift(x, y - 12)}`],
        [at + 0.85, `${HIDDEN};${shift(x, y - 14)}`],
      ]),
    );
  return [
    group([drawSprite(context, FARM.plus)], {
      class: rise(PULLS.slice(0, -1).map((press, n) => ({ at: press + 0.25, x: 89, y: 66 - n * 4 }))),
      opacity: 0,
    }),
    group([drawSprite(context, FARM.prize)], { class: rise([{ at: release + 0.2, x: 86, y: 33 }]), opacity: 0 }),
  ];
}

/** The prize: coins jump out of the ground around the turnip and gather at the bar. */
function drawCoins(context: SceneContext): string[] {
  const peaks = [
    [34, 34],
    [96, 52],
    [22, 58],
    [104, 74],
    [84, 28],
  ] as const;
  return peaks.map(([x, y], n) => {
    const start = release + 0.05 + n * 0.06;
    const flight = storyOf(context).play([
      [start - 0.01, `${HIDDEN};${shift(46, 84)}`],
      [start, `${SHOWN};${shift(46, 84)}`, "ease-out"],
      [start + 0.4, `${SHOWN};${shift(x, y)}`, "ease-in"],
      [start + 0.85, `${SHOWN};${shift(COIN.x, COIN.y)}`],
      [start + 0.86, `${HIDDEN};${shift(COIN.x, COIN.y)}`],
    ]);
    return group([drawSprite(context, FARM.coin)], { class: flight, opacity: 0 });
  });
}

/** One stage of the work covers the next one until its window slides down. */
function drawStage(context: SceneContext, leaves: Span, content: string): string {
  const { width, height } = SCREEN;
  return drawWindow(
    context,
    square(SCREEN),
    [
      { at: leaves.from, easing: "ease-in-out" },
      { at: leaves.to, y: height + 2 },
    ],
    [content],
    [rect(0, -2, width, 2, PALETTE.cream)],
  );
}

/**
 * The left screen: the finished game, and over it a pile of its stages, which comes down with the new sheet on the top.
 */
export function drawFarm(context: SceneContext): string[] {
  const story = storyOf(context);
  const { early, finished, prototype, sheet } = STORY;
  // Without motion only the finished game is left.
  const shown = story.play([[0, SHOWN]]);
  const fall = story.play([
    [sheet.from, shift(0, -SCREEN.height - 2), "ease-in-out"],
    [sheet.to, shift(0)],
  ]);
  return [
    drawSprite(context, FARM.field),
    drawBar(context),
    // The coins fly out from behind the turnip.
    ...drawCoins(context),
    drawActors(context),
    ...drawNumbers(context),
    group(
      [
        group(
          [
            drawStage(context, finished, drawSprite(context, FARM.early)),
            drawStage(context, early, drawPrototype(context)),
            drawStage(context, prototype, drawSketch(context)),
          ],
          { class: fall },
        ),
      ],
      { class: shown, opacity: 0 },
    ),
  ];
}
