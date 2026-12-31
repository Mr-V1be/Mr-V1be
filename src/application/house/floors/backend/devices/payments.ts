import { PALETTE } from "../../../kit/palette.js";
import type { SceneContext } from "../../../kit/scene.js";
import { box, rect } from "../../../kit/shapes.js";
import { panel } from "../grid.js";
import { TONE } from "../palette.js";

const DISPLAY = { x: 3, y: 3, width: 28, height: 24, text: 20, baseline: 19.1 } as const;
/** A bank card in the reader: a stripe along its upper edge and a chip. */
const CARD = {
  x: 36,
  y: 4,
  width: 28,
  height: 20,
  stripe: { y: 3, height: 3.6 },
  chip: { x: 4, y: 9, width: 6, height: 4.6 },
} as const;
const SLOT = { x: 34, y: 20, width: 32, height: 7 } as const;

/** The payment terminal: a display with the total and a card standing in the reader. */
export function drawPayments(context: SceneContext, unit: number): readonly string[] {
  const front = panel("backup", unit, 2);
  const { x, y } = front;
  const { stripe, chip } = CARD;
  return [
    box(front, TONE.face, 2),
    rect(x + DISPLAY.x, y + DISPLAY.y, DISPLAY.width, DISPLAY.height, TONE.bay, 2),
    context.text(
      "$",
      x + DISPLAY.x + DISPLAY.width / 2,
      y + DISPLAY.y + DISPLAY.baseline,
      { role: "display", size: DISPLAY.text },
      PALETTE.green,
      "middle",
    ),
    rect(x + CARD.x, y + CARD.y, CARD.width, CARD.height, PALETTE.cream, 2),
    rect(x + CARD.x, y + CARD.y + stripe.y, CARD.width, stripe.height, TONE.faceDark),
    rect(x + CARD.x + chip.x, y + CARD.y + chip.y, chip.width, chip.height, PALETTE.yellow, 1),
    rect(x + SLOT.x, y + SLOT.y, SLOT.width, SLOT.height, TONE.bay, 2),
  ];
}
