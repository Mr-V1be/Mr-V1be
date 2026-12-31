import { square } from "../../kit/outlines.js";
import type { SceneContext } from "../../kit/scene.js";
import { group, path, rect } from "../../kit/shapes.js";
import { HIDDEN, SHOWN, fade, pose, shift } from "../../kit/states.js";
import type { Key } from "../../kit/timeline.js";
import { drawSprite, TOWN, type Sprite } from "./pictures.js";
import { JUMPS, SCREEN, STORY, storyOf } from "./story.js";
import { drawWindow, type Place } from "./window.js";

const SNOW = "#E6EBFF";
/** One press is three strokes of the shovel, from right to left. */
const STROKES = { count: 3, each: 0.24, every: 0.3 } as const;
/** Ragged side of the snow, in dots: how far every step of the wall stands out. */
const RAGS = [0, 3, 1, 4, 3, 6, 4, 8, 7, 10, 8, 12, 11, 14] as const;
const RAG = { height: 6, widest: Math.max(...RAGS) } as const;
const LAMPS = ["#FFD45A", "#FF5A50", "#5CC8FF", "#7BE06A", "#FF7AD2"] as const;
const { digs, lamps, snow, storm, windows } = STORY;

interface Layer {
  readonly sprite: Sprite;
  readonly press: number;
  /** Where the blade works, dots from the top of the screen. */
  readonly depth: number;
}

const LAYERS: readonly Layer[] = [
  { sprite: TOWN.low, press: digs[1], depth: 88 },
  { sprite: TOWN.deep, press: digs[0], depth: 44 },
];

/** The upper layer goes first. */
const order = LAYERS.toReversed();

const REACH = SCREEN.width + RAG.widest + 4;
const strokeAt = (press: number, n: number): number => press + 0.06 + n * STROKES.every;
/** How far to the left the wall of snow has moved after so many strokes. */
const wallAfter = (n: number): number => -(REACH / STROKES.count) * n;

function drawSnow(context: SceneContext, { sprite, press }: Layer): string {
  const { box } = sprite;
  const steps = RAGS.flatMap((x, n) =>
    n * RAG.height < box.height ? [`H${SCREEN.width + x}v${Math.min(RAG.height, box.height - n * RAG.height)}`] : [],
  );
  const places = Array.from({ length: STROKES.count }, (_, n): Place[] => [
    { at: strokeAt(press, n), x: wallAfter(n), easing: "ease-in-out" },
    { at: strokeAt(press, n) + STROKES.each, x: wallAfter(n + 1) },
  ]).flat();
  return drawWindow(context, `M0 ${box.y}${steps.join("")}H0z`, places, [drawSprite(context, sprite)]);
}

/** Lumps of snow fly apart from the blade with every stroke. */
function drawLumps(context: SceneContext): string {
  const lumps = [
    [-15, -4, 4],
    [-6, -14, 3],
    [5, -18, 4],
    [13, -10, 3],
    [19, -2, 2],
  ] as const;
  const bursts = order.flatMap(({ press, depth }) =>
    Array.from({ length: STROKES.count }, (_, n): Key[] => {
      const start = strokeAt(press, n) + 0.06;
      const x = SCREEN.width + wallAfter(n) - 22;
      return [
        [start - 0.01, `${HIDDEN};${pose({ x, y: depth + 12, scale: 0.2 })}`],
        [start, `${SHOWN};${pose({ x, y: depth + 12, scale: 0.2 })}`],
        [start + 0.16, `${SHOWN};${pose({ x: x - 10, y: depth, scale: 1 })}`],
        [start + 0.27, `${HIDDEN};${pose({ x: x - 14, y: depth + 10, scale: 1.1 })}`],
      ];
    }).flat(),
  );
  return group(
    lumps.map(([x, y, size], n) => rect(x, y, size, size, n % 2 === 0 ? "#DCE3FF" : "#A9B6F0")),
    { class: storyOf(context).play(bursts), opacity: 0 },
  );
}

/** The shovel comes in from the right, makes its strokes and leaves; the blade is down only while it digs. */
function drawShovel(context: SceneContext): string {
  const story = storyOf(context);
  const way = order.flatMap(({ press, depth }): Key[] => {
    const at = (second: number, n: number, lift: number): Key => [
      second,
      shift(SCREEN.width + wallAfter(n) - 8, depth + lift),
      "ease-in-out",
    ];
    return [
      [press - 0.3, shift(SCREEN.width + 24, depth - 12), "ease-out"],
      ...Array.from({ length: STROKES.count }, (_, n): Key[] => [
        at(strokeAt(press, n), n, -4),
        at(strokeAt(press, n) + STROKES.each, n + 1, 8),
      ]).flat(),
      // It leaves only when the last stroke is over, and the way back to the right is never seen.
      [strokeAt(press, STROKES.count) + 0.12, shift(-44, depth - 12), "step-end"],
    ];
  });
  // Two pictures take turns: the blade in the snow and the blade in the air.
  const blade = (sprite: Sprite, x: number, digging: 0 | 1): string => {
    const [resting, working] = [fade(1 - digging), fade(digging)];
    const turns = order.flatMap(({ press }) =>
      Array.from({ length: STROKES.count }, (_, n): Key[] => [
        [strokeAt(press, n), working],
        [strokeAt(press, n) + STROKES.each, resting],
      ]).flat(),
    );
    return group([group([drawSprite(context, sprite)], { class: story.play([[0, resting], ...turns], JUMPS) })], {
      transform: `translate(${x} 0)`,
    });
  };
  return group([blade(TOWN.shovelUp, 0, 0), blade(TOWN.shovelDown, 4, 1)], {
    class: story.play(way),
    transform: "translate(-60 0)",
  });
}

/** The house sends its lights to the fir, the last one flies up to the star. */
function drawLights(context: SceneContext): string[] {
  const flights = [
    [66, 104, 150, 92],
    [48, 98, 127, 84],
    [54, 68, 147, 62],
    [32, 68, 131, 44],
    [40, 98, 137, 15],
  ] as const;
  return flights.map(([x, y, toX, toY], n) => {
    const start = lamps.from + n * 0.03;
    const end = lamps.to - (flights.length - 1 - n) * 0.03;
    const keys: readonly Key[] = [
      [start - 0.01, `${HIDDEN};${shift(x, y)}`],
      [start, `${SHOWN};${shift(x, y)}`, "ease-out"],
      [(start + end) / 2, `${SHOWN};${shift((x + toX) / 2, Math.min(y, toY) - 16)}`, "ease-in"],
      [end, `${SHOWN};${shift(toX, toY)}`],
      [end + 0.01, `${HIDDEN};${shift(toX, toY)}`],
    ];
    return path("M1 0h2v1h1v2h-1v1h-2v-1h-1v-2h1z", LAMPS[n] ?? LAMPS[0], {
      class: storyOf(context).play(keys),
      opacity: 0,
    });
  });
}

/** Two sheets of flakes fall at their own pace; each covers the screen twice, so it can start again unseen. */
function drawFlakes(context: SceneContext): string[] {
  const { width, height } = SCREEN;
  return [
    { seconds: 10, size: 1, seed: 7 },
    { seconds: 20 / 3, size: 2, seed: 19 },
  ].map(({ seconds, size, seed }) => {
    const count = 11;
    const flakes = Array.from({ length: count }, (_, n) => ({
      x: Math.floor(((n * 7 + seed) % count) * (width / count) + ((n * seed) % 9)),
      y: Math.floor(((n + 0.5) * height) / count),
    }));
    const d = flakes
      .flatMap(({ x, y }) => [y, y - height].map((top) => square({ x, y: top, width: size, height: size })))
      .join("");
    return path(d, SNOW, {
      class: context.motion.loop({ 0: shift(0), 100: shift(0, height) }, { seconds, easing: "linear" }),
      opacity: 0.8,
    });
  });
}

/** A blizzard passes over the town: one long cloud of flakes, blown to the left. */
function drawStorm(context: SceneContext): string {
  const { width, height } = SCREEN;
  const cloud = { height: height * 2.4, drift: 60, count: 72 } as const;
  const flakes = Array.from({ length: cloud.count }, (_, n) => {
    const size = 1 + (n % 3);
    const x = (n * 83) % (width + cloud.drift);
    return square({ x, y: -Math.floor(((n + 0.5) * cloud.height) / cloud.count), width: size, height: size });
  });
  const blows = storyOf(context).play([
    [storm.from, shift(0)],
    [storm.to, shift(-cloud.drift, cloud.height + height)],
  ]);
  return path(flakes.join(""), SNOW, { class: blows, opacity: 0.9 });
}

/** The right screen: a blizzard buries the street, the shovel digs it out and the lights come back, up to the star. */
export function drawTown(context: SceneContext): string[] {
  const story = storyOf(context);
  // The snow comes up from under the pavement; by the end of the loop all of it is dug away, so it goes back unseen.
  const heap = story.play([
    [snow.from, shift(0, SCREEN.height - TOWN.deep.box.y + 2), "ease-in-out"],
    [snow.to, shift(0)],
  ]);
  const buried = (out: number, lit: number): string =>
    story.change(HIDDEN, [
      { from: snow.to - 0.2, to: snow.to, css: SHOWN },
      { from: out, to: lit, css: HIDDEN },
    ]);
  return [
    drawSprite(context, TOWN.street),
    group([drawSprite(context, TOWN.house)], { class: buried(windows, windows + 0.12), opacity: 0 }),
    group([drawSprite(context, TOWN.fir)], { class: buried(lamps.to - 0.1, lamps.to + 0.15), opacity: 0 }),
    // Without motion the snow stays under the pavement.
    group(
      LAYERS.map((layer) => drawSnow(context, layer)),
      { class: heap, transform: `translate(0 ${SCREEN.height})` },
    ),
    drawLumps(context),
    drawShovel(context),
    ...drawLights(context),
    ...drawFlakes(context),
    drawStorm(context),
  ];
}
