import { PALETTE } from "../../../kit/palette.js";
import { circle, rect } from "../../../kit/shapes.js";
import { SCENE, type Rect } from "../../../layout.js";
import { COLUMN, columnX, FRAME, rackTop, unitY, type ColumnName } from "../grid.js";
import { cells } from "../marks.js";
import { TONE } from "../palette.js";

const FOOT = { width: 14, inset: 8 } as const;
const PLATE = { width: 20, height: 3, right: 18 } as const;

/** The cabinet itself: a header with a name plate and a lamp, a dark bay between two posts, a base and two feet. */
export function drawFrame(column: ColumnName, firstUnit = 0): readonly string[] {
  const x = columnX(column);
  const right = x + COLUMN.width;
  const top = rackTop(firstUnit);
  const bottom = SCENE.height - FRAME.feet;
  const bay = unitY(firstUnit) - 1;
  const headerMiddle = top + FRAME.header / 2;
  return [
    ...[x + FOOT.inset, right - FOOT.inset - FOOT.width].flatMap((foot) => [
      rect(foot + FOOT.width / 2 - 3, bottom - 1, 6, FRAME.feet, TONE.frameDark),
      rect(foot, SCENE.height - 3, FOOT.width, 3, TONE.frame, 1),
    ]),
    rect(x, bottom - 12, COLUMN.width, 12, TONE.frameDark, 5),
    rect(x, top, COLUMN.width, bottom - FRAME.base + 1 - top, TONE.frame, 5),
    rect(x, bottom - 14, COLUMN.width, 14 - FRAME.base + 1, TONE.frame),
    rect(x + FRAME.post, bay, COLUMN.width - FRAME.post * 2, bottom - FRAME.base - bay + 1, TONE.bay, 2),
    rect(
      right - PLATE.right - PLATE.width,
      headerMiddle - PLATE.height / 2,
      PLATE.width,
      PLATE.height,
      TONE.mark,
      PLATE.height / 2,
    ),
    circle(right - FRAME.face - 2.5, headerMiddle, 2.2, PALETTE.green),
  ];
}

/** Front panel of a device with a handle at both ends, as rack equipment has. */
export function drawPanel(box: Rect): readonly string[] {
  return [
    rect(box.x, box.y, box.width, box.height, TONE.face, 2),
    cells(
      [
        [box.x + 2.5, box.y + 3],
        [box.x + box.width - 4.5, box.y + 3],
      ],
      2,
      box.height - 6,
      TONE.mark,
    ),
  ];
}
