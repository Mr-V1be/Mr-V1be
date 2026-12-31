import type { SceneContext } from "../../../kit/scene.js";
import { rect } from "../../../kit/shapes.js";
import { LOW_FIRST_UNIT, panel } from "../grid.js";
import { cells, type Point } from "../marks.js";
import { TONE } from "../palette.js";
import { drawFrame } from "./frame.js";
import { drawLibrary } from "./library.js";
import { drawPayments } from "./payments.js";

/** The warm air comes out here, right under the cat. */
function drawVent(unit: number): readonly string[] {
  const { x, y, width, height } = panel("backup", unit);
  return [
    rect(x, y, width, height, TONE.faceDark, 2),
    cells(
      [3, 6.3, 9.6].map((shift): Point => [x + 6, y + shift]),
      width - 12,
      1.6,
      TONE.bay,
    ),
  ];
}

export function drawBackup(context: SceneContext): readonly string[] {
  return [
    ...drawFrame("backup", LOW_FIRST_UNIT),
    ...drawVent(LOW_FIRST_UNIT),
    ...drawPayments(context, LOW_FIRST_UNIT + 1),
    ...drawLibrary(context, LOW_FIRST_UNIT + 3),
  ];
}
