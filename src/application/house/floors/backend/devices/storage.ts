import { PALETTE } from "../../../kit/palette.js";
import type { SceneContext } from "../../../kit/scene.js";
import { box, group, rect } from "../../../kit/shapes.js";
import type { Rect } from "../../../layout.js";
import { panel } from "../grid.js";
import { cells, dots, type Point } from "../marks.js";
import { LIGHT, TONE } from "../palette.js";
import { BEAT, glow } from "../story.js";
import { drawFrame, drawPanel } from "./frame.js";

const GAP = 2;
const DISKS = { columns: 3, rows: 3, latch: { x: 3, y: 9, width: 11, height: 2 }, lamp: { right: 4, y: 4.4 } } as const;
const SOLID = { columns: 9 } as const;

function split(shelf: Rect, columns: number): readonly Rect[] {
  const width = (shelf.width - GAP * (columns - 1)) / columns;
  return Array.from({ length: columns }, (_, index) => ({ ...shelf, x: shelf.x + index * (width + GAP), width }));
}

const latch = (disk: Rect): Point => [disk.x + DISKS.latch.x, disk.y + DISKS.latch.y];
const diskLamp = (disk: Rect): Point => [disk.x + disk.width - DISKS.lamp.right, disk.y + DISKS.lamp.y];

function shelfDisks(unit: number): readonly Rect[] {
  return Array.from({ length: DISKS.rows }, (_, row) => split(panel("storage", unit + row), DISKS.columns)).flat();
}

/** Three rows of big disks. */
function drawDisks(context: SceneContext, unit: number): readonly string[] {
  const disks = shelfDisks(unit);
  return [
    ...disks.map((disk) => box(disk, TONE.face, 2)),
    cells(disks.map(latch), DISKS.latch.width, DISKS.latch.height, TONE.bay),
    dots(disks.map(diskLamp), 2.6, LIGHT[context.theme].lamp),
  ];
}

/** One row of narrow fast drives. */
function drawSolidDrives(context: SceneContext, unit: number): readonly string[] {
  const drives = split(panel("storage", unit, 2), SOLID.columns);
  return [
    ...drives.map((drive) => box(drive, TONE.face, 1.5)),
    cells(
      drives.map(({ x, y, width }) => [x + width / 2 - 1, y + 5]),
      2,
      13,
      TONE.mark,
    ),
    dots(
      drives.map(({ x, y, width, height }) => [x + width / 2, y + height - 5]),
      2.4,
      LIGHT[context.theme].lamp,
    ),
  ];
}

/** The controller shows how full the shelves are. */
function drawController(unit: number): readonly string[] {
  const front = panel("storage", unit);
  return [
    ...drawPanel(front),
    rect(front.x + 8, front.y + 3.5, front.width - 16, front.height - 7, TONE.bay, 1.5),
    rect(front.x + 10.5, front.y + 6, 31, 2, PALETTE.blue, 1),
  ];
}

/** The disk that holds the answer. */
function drawFound(context: SceneContext, disk: Rect): string {
  const { width, height } = DISKS.latch;
  return group(
    [
      box(disk, PALETTE.blue, 2),
      cells([latch(disk)], width, height, PALETTE.white),
      dots([diskLamp(disk)], 2.6, PALETTE.white),
    ],
    { opacity: 0, class: glow(context, BEAT.storage) },
  );
}

export function drawStorage(context: SceneContext): readonly string[] {
  const shelves = [1, 6] as const;
  const found = shelfDisks(shelves[0])[4];
  return [
    ...drawFrame("storage"),
    ...drawController(0),
    ...shelves.flatMap((unit) => drawDisks(context, unit)),
    ...[4, 9].flatMap((unit) => drawSolidDrives(context, unit)),
    ...(found === undefined ? [] : [drawFound(context, found)]),
  ];
}
