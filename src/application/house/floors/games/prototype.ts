import { square } from "../../kit/outlines.js";
import type { SceneContext } from "../../kit/scene.js";
import { box, group, path } from "../../kit/shapes.js";
import { HIDDEN, SHOWN, shift } from "../../kit/states.js";
import { JUMPS, SCREEN, STORY, storyOf } from "./story.js";

/** Side of one brick of the prototype; every brick of the lists below is column, row, width, height. */
const BRICK = 4;
type Bricks = readonly (readonly [column: number, row: number, width: number, height: number])[];

const INK = {
  grass: "#8FC97A",
  path: "#E3C891",
  body: "#F5C24B",
  crown: "#E9788F",
  leaf: "#3E9A55",
  dark: "#3A2A4A",
  rope: "#B9793F",
  dog: "#8A5A3C",
  cat: "#8C8FA6",
  mouse: "#D9C7B8",
  roof: "#D8654F",
  wood: "#A8713F",
} as const;

const bricks = (color: string, list: Bricks): string =>
  path(
    list
      .map(([column, row, width, height]) =>
        square({ x: column * BRICK, y: row * BRICK, width: width * BRICK, height: height * BRICK }),
      )
      .join(""),
    color,
  );

const YARD = [
  bricks(INK.path, [[0, 25, 44, 4]]),
  bricks(INK.roof, [
    [34, 8, 4, 1],
    [32, 9, 8, 1],
  ]),
  bricks(INK.wood, [
    [33, 10, 1, 4],
    [38, 10, 1, 4],
    [32, 14, 8, 3],
  ]),
  bricks(INK.body, [
    [28, 11, 3, 2],
    [41, 12, 2, 2],
  ]),
  bricks(INK.leaf, [
    [29, 13, 1, 4],
    [41, 14, 1, 3],
  ]),
  bricks(INK.dark, [[25, 2, 17, 3]]),
];

const TURNIP = [
  bricks(INK.leaf, [
    [11, 11, 3, 8],
    [8, 12, 2, 3],
    [9, 14, 2, 3],
    [15, 14, 4, 2],
    [14, 15, 2, 3],
    [8, 16, 4, 2],
    [14, 17, 6, 1],
  ]),
  bricks(INK.crown, [
    [9, 19, 7, 1],
    [7, 20, 11, 1],
    [6, 21, 13, 1],
  ]),
  bricks(INK.body, [
    [6, 22, 13, 1],
    [5, 23, 15, 2],
  ]),
  bricks(INK.dark, [
    [9, 22, 1, 2],
    [15, 22, 1, 2],
  ]),
];

const MOUND = bricks(INK.wood, [[4, 25, 17, 2]]);

const CREW = [
  bricks(INK.rope, [
    [16, 19, 1, 1],
    [17, 20, 1, 1],
    [18, 21, 1, 1],
    [19, 22, 1, 1],
    [20, 23, 2, 1],
    [21, 24, 20, 1],
  ]),
  bricks(INK.dog, [
    [22, 24, 1, 1],
    [23, 23, 2, 2],
    [24, 24, 5, 2],
    [24, 26, 1, 1],
    [27, 26, 1, 1],
    [28, 23, 1, 1],
  ]),
  bricks(INK.dark, [[25, 23, 1, 2]]),
  bricks(INK.cat, [
    [30, 22, 1, 1],
    [32, 22, 1, 1],
    [30, 23, 3, 2],
    [31, 25, 4, 1],
    [31, 26, 1, 1],
    [33, 26, 1, 1],
    [34, 22, 1, 3],
  ]),
  bricks(INK.mouse, [
    [37, 22, 2, 1],
    [36, 23, 3, 1],
    [37, 24, 2, 3],
    [39, 26, 1, 1],
  ]),
];

/** The first playable build: bricks instead of art, and the very first press already moves the turnip. */
export function drawPrototype(context: SceneContext): string {
  const story = storyOf(context);
  const press = STORY.trial;
  const hop = story.play(
    [
      [press - 0.1, shift(0)],
      [press + 0.08, shift(0, -BRICK)],
      [press + 0.2, shift(0, -BRICK * 2)],
      [press + 0.4, shift(0, -BRICK)],
      [press + 0.5, shift(0)],
    ],
    JUMPS,
  );
  const tug = story.play(
    [
      [press - 0.1, shift(0)],
      [press + 0.08, shift(BRICK)],
      [press + 0.5, shift(0)],
    ],
    JUMPS,
  );
  const score = story.play(
    [
      [press - 0.1, HIDDEN],
      [press + 0.2, SHOWN],
    ],
    JUMPS,
  );
  return group([
    box(SCREEN, INK.grass),
    ...YARD,
    group([bricks(INK.body, [[26, 3, 5, 1]])], { class: score }),
    group(TURNIP, { class: hop }),
    MOUND,
    group(CREW, { class: tug }),
  ]);
}
