import type { ImageCanvas } from "../kit/image-canvas.js";
import { PALETTE } from "../kit/palette.js";
import { circle, rect, stroke } from "../kit/shapes.js";

const VENT = { width: 12, height: 32, cap: { width: 18, height: 5 }, collar: { width: 16, height: 3 } } as const;
const ANTENNA = {
  height: 78,
  mast: 3,
  foot: { width: 12, height: 3 },
  bars: [16, 12, 8],
  gap: 9,
  top: 11,
  lamp: 3,
} as const;

/** Stands on the cornice at x, in the strip between the outer wall and the sign. */
export function drawVent(canvas: ImageCanvas, x: number, deck: number): string[] {
  const { steel, steelShade } = canvas.tokens;
  const { width, height, cap, collar } = VENT;
  const top = deck - height;
  return [
    rect(x - width / 2, top, width, height, steel),
    rect(x + width / 2 - 4, top, 4, height, steelShade),
    ...[0, 1, 2].map((index) => rect(x - width / 2 + 3, top + 10 + index * 5, width - 9, 2, steelShade, 1)),
    rect(x - cap.width / 2, top - 1, cap.width, cap.height, steel, 2),
    rect(x - cap.width / 2 + 1, top + cap.height - 2.5, cap.width - 2, 1.5, steelShade),
    rect(x - collar.width / 2, deck - collar.height, collar.width, collar.height, steelShade, 1),
  ];
}

export function drawAntenna(canvas: ImageCanvas, x: number, deck: number): string[] {
  const { steel, steelShade } = canvas.tokens;
  const { height, mast, foot, bars, gap, top, lamp } = ANTENNA;
  const peak = deck - height;
  return [
    ...bars.map((width, index) =>
      stroke(`M${x - width / 2} ${peak + top + (bars.length - 1 - index) * gap}h${width}`, steel, 2),
    ),
    rect(x - mast / 2, peak, mast, height, steel),
    rect(x - foot.width / 2, deck - foot.height, foot.width, foot.height, steelShade, 1),
    circle(x, peak - lamp + 0.5, lamp, PALETTE.red),
  ];
}
