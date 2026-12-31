import type { ImageCanvas } from "../kit/image-canvas.js";
import { corner } from "../kit/outlines.js";
import { group, path, rect } from "../kit/shapes.js";
import { JOINT, drawSeam } from "./walls.js";

const CORNER = 24;
const BLOCK = { radius: 4, shade: 5 } as const;
const PILE = { width: 16, side: 5 } as const;
/** The lower layer of the soil: its mean depth as a share, and how far its waves rise and how long they are. */
const LAYER = { depth: 0.56, rise: 2.6, length: 94 } as const;
/** Pebbles in shares of the width and of the depth of the soil, with a scale. */
const PEBBLES: readonly (readonly [x: number, y: number, scale: number])[] = [
  [0.065, 0.3, 1],
  [0.128, 0.76, 0.7],
  [0.205, 0.32, 0.6],
  [0.258, 0.78, 0.95],
  [0.405, 0.3, 0.65],
  [0.452, 0.78, 0.6],
  [0.53, 0.3, 1],
  [0.612, 0.78, 0.75],
  [0.72, 0.3, 0.75],
  [0.8, 0.78, 0.95],
  [0.862, 0.3, 0.55],
];
const PEBBLE = {
  body: "M-10 1.5C-10 -3 -5.5 -5 -0.5 -5C5.5 -5 10 -2.5 10 1.2C10 4 6 5 0 5C-6.5 5 -10 4.4 -10 1.5Z",
  side: "M-9.6 2.6C-5 4 5 4 9.7 2.2C9 4.4 5.4 5 0 5C-5.4 5 -8.8 4.6 -9.6 2.6Z",
} as const;

export interface GroundPlace {
  /** Bottom of the concrete, bottom of the soil. */
  readonly concrete: number;
  readonly bottom: number;
  /**
   * Cuts between the images of the buttons: the joint of the concrete runs along each one, so the cut is never seen.
   */
  readonly cuts: readonly number[];
}

/** Everything under the shelf of the house, in the coordinates of the whole page. */
export function drawGround(canvas: ImageCanvas, place: GroundPlace): string[] {
  const { tokens, geometry } = canvas;
  const { width } = geometry;
  const { concrete, bottom, cuts } = place;
  const depth = bottom - concrete;
  const lap = BLOCK.radius * 2;
  const under = `V${bottom - CORNER}${corner(CORNER, -1, 1)}H${CORNER}${corner(CORNER, -1, -1)}Z`;
  return [
    path(`M0 ${concrete - lap}H${width}${under}`, tokens.soil),
    path(waves(width, concrete + depth * LAYER.depth) + under, tokens.soilDeep),
    group(PEBBLES.map(([x, y, scale]) => drawPebble(canvas, x * width, concrete + y * depth, scale))),
    ...cuts.flatMap((x) => [
      rect(x - PILE.width / 2, concrete - lap, PILE.width, depth + lap, tokens.concrete),
      rect(x + PILE.width / 2 - PILE.side, concrete - lap, PILE.side, depth + lap, tokens.concreteShade),
    ]),
    rect(0, 0, width, concrete, tokens.concreteShade, BLOCK.radius),
    rect(0, 0, width, concrete - BLOCK.shade, tokens.concrete, BLOCK.radius),
    drawSeam(canvas, 0),
    ...cuts.map((x) => rect(x - JOINT / 2, 0, JOINT, bottom, tokens.concreteJoint)),
  ];
}

/** A calm wavy line across the whole page, from the left edge to the right one. */
function waves(width: number, y: number): string {
  const count = Math.round(width / LAYER.length);
  const step = width / count;
  return (
    `M0 ${y}` +
    Array.from(
      { length: count },
      (_, index) =>
        `Q${(index + 0.5) * step} ${y + (index % 2 === 0 ? -1 : 1) * LAYER.rise * 2} ${(index + 1) * step} ${y}`,
    ).join("")
  );
}

function drawPebble({ tokens }: ImageCanvas, x: number, y: number, scale: number): string {
  const parts = [path(PEBBLE.body, tokens.stone), path(PEBBLE.side, tokens.stoneShade)];
  return group(parts, { transform: `translate(${x} ${y}) scale(${scale})` });
}
