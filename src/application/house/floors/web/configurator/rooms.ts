import { square } from "../../../kit/outlines.js";
import { PALETTE } from "../../../kit/palette.js";
import { group, path, rect, stroke } from "../../../kit/shapes.js";
import type { Rect } from "../../../layout.js";

const COLOR = {
  light: "#FFDC9C",
  floor: "#D99F60",
  curtain: "#FFF1D6",
  fold: "#EFD3A2",
  wood: "#A56B3A",
  dark: "#6E4526",
  lamp: PALETTE.cream,
  leaf: "#5F8670",
  clay: "#C4683F",
  sofa: "#7F9C8E",
  seat: "#6C897B",
} as const;
const FLOOR = 2.6;
const CURTAIN = 4;
/** Middle of a pane between the curtain and the middle bar, from the axis of the window. */
const PANE = 5.8;
const both = (make: (x: number) => string) => make(-PANE) + make(PANE);

/** Things in a room stand on y = 0 and are centred on the axis of the window or of its pane. */
type Room = (ceiling: number) => readonly string[];

const living: Room = () => [
  path(
    both((x) => `M${x - 3} -25h6v8h-6z`),
    COLOR.dark,
  ),
  path(
    both((x) => `M${x - 2} -24h4v6h-4z`),
    COLOR.lamp,
  ),
  rect(-10, -9.5, 20, 7, COLOR.sofa, 2),
  rect(-11, -6, 22, 5, COLOR.seat, 1.6),
  path("M-9.4 -1.2h1.6v1.2h-1.6zM7.8 -1.2h1.6v1.2h-1.6z", COLOR.dark),
  rect(-8, -9, 4.4, 4, COLOR.clay, 1),
];

const study: Room = () => [
  path(`M${-PANE - 2.6} -5h5.2l-.7 5h-3.8z`, COLOR.clay),
  stroke(`M${-PANE} -5v-13m0 9q-3.6 -1 -3.6 -6m3.6 6q3.6 -1 3.6 -6`, COLOR.leaf, 2),
  stroke(`M${PANE} -.6v-15.4m-2.4 15.4h4.8`, COLOR.dark, 1.2),
  path(`M${PANE - 2.2} -21.5h4.4l1.6 6h-7.6z`, COLOR.lamp),
];

const dining: Room = (ceiling) => [
  stroke(
    both((x) => `M${x} ${ceiling}V-20`),
    COLOR.dark,
    0.8,
  ),
  path(
    both((x) => `M${x - 3.4} -17a3.4 3.4 0 0 1 6.8 0z`),
    COLOR.clay,
  ),
  path(
    both((x) => `M${x - 2.6} -5.4h5.2v1.4h-.6v4h-1.1v-4h-1.8v4h-1.1v-4h-.6z`),
    COLOR.wood,
  ),
  path("M-11 -9.4h22v1.6h-.4v7.8h-1.2v-7.8h-18.8v7.8h-1.2v-7.8h-.4z", COLOR.dark),
];

const SHELVES = [-8.8, -16.2, -23.6] as const;
/** Books of one shelf from its left end: height and colour. */
const BOOK = { width: 1.6, step: 1.9 } as const;
const BOOKS: readonly (readonly (readonly [number, string])[])[] = [
  [
    [5, COLOR.clay],
    [5.4, COLOR.seat],
    [4.6, COLOR.lamp],
    [5.2, COLOR.dark],
  ],
  [
    [5.4, COLOR.seat],
    [5, COLOR.lamp],
    [5.2, COLOR.clay],
  ],
  [
    [4.8, COLOR.lamp],
    [5.2, COLOR.dark],
    [5, COLOR.seat],
    [5.4, COLOR.clay],
  ],
];
const library: Room = () => {
  const books = SHELVES.flatMap((y, shelf) =>
    [-PANE, PANE].flatMap((x, side) =>
      (BOOKS[(shelf + side) % BOOKS.length] ?? []).map(([height, color], index) => ({
        color,
        shape: square({ x: x - 3.8 + index * BOOK.step, y: y - height, width: BOOK.width, height }),
      })),
    ),
  );
  return [
    path(SHELVES.map((y) => both((x) => square({ x: x - 4.4, y, width: 8.8, height: 1.2 }))).join(""), COLOR.wood),
    ...[...new Set(books.map(({ color }) => color))].map((color) =>
      path(
        books
          .filter((book) => book.color === color)
          .map(({ shape }) => shape)
          .join(""),
        color,
      ),
    ),
    path(
      both((x) => square({ x: x - 4.4, y: -6, width: 8.8, height: 6 })),
      COLOR.wood,
    ),
    stroke(
      both((x) => `M${x - 1.2} -4h2.4`),
      COLOR.dark,
      1,
    ),
  ];
};

const ROOMS: readonly Room[] = [living, study, dining, library];

/** Lit rooms behind the windows: a wall of light, its own things in each, and curtains drawn to the sides. */
export function drawRooms(panes: readonly Rect[]): readonly string[] {
  const each = (part: (glass: Rect) => Rect) => panes.map((glass) => square(part(glass))).join("");
  const things = panes.map((glass, index) => {
    const room = ROOMS[index];
    if (room === undefined) throw new Error(`No room is designed for window ${index}`);
    return group(room(FLOOR - glass.height), {
      transform: `translate(${glass.x + glass.width / 2} ${glass.y + glass.height - FLOOR})`,
    });
  });
  const folds = panes.flatMap(({ x, y, width, height }) =>
    [CURTAIN / 2, width - CURTAIN / 2].map((offset) => square({ x: x + offset - 0.4, y, width: 0.8, height })),
  );
  return [
    path(
      each((glass) => glass),
      COLOR.light,
    ),
    path(
      each(({ x, y, width, height }) => ({ x, y: y + height - FLOOR, width, height: FLOOR })),
      COLOR.floor,
    ),
    ...things,
    path(
      each((glass) => ({ ...glass, width: CURTAIN })) +
        each((glass) => ({ ...glass, x: glass.x + glass.width - CURTAIN, width: CURTAIN })),
      COLOR.curtain,
    ),
    path(folds.join(""), COLOR.fold),
  ];
}
