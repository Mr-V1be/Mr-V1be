import type { ImageCanvas } from "../kit/image-canvas.js";
import { rect, stroke } from "../kit/shapes.js";
import { floorHeight, roomRect, shaftRect, type Layout, type Rect } from "../layout.js";

/**
 * The image of the last floor goes further down by this much: it holds the whole shelf the house stands on, and the cut
 * runs along the seam between the shelf and the concrete.
 */
export const SHELF = 4;

/** Hides the row of half-transparent pixels that browsers leave between two images at fractional scales. */
export const JOINT = 2;
/** Everything reaches past the image, so scaling never opens a gap between floors. */
const SPILL = 4;
/**
 * Walls and slabs lie over the edge of the room: two shapes that only touch let the page shine through at fractional
 * scales.
 */
export const LAP = 1;
/** The darker side of the slabs and of the outer wall, away from the light: below and on the right. */
const SIDE = 2;
/** The lip around every opening: it keeps a room apart from a frame of nearly the same color. */
const TRIM = 2;

/** Which half of the slab the image holds: the cut runs through its middle. */
export const SLAB_FROM_ABOVE = 1;
export const SLAB_FROM_BELOW = -1;

/** The half of a slab at the edge `cut` of an image, with its ledge and the joint of the plates along the cut. */
export function drawSlabHalf(
  canvas: ImageCanvas,
  cut: number,
  side: typeof SLAB_FROM_ABOVE | typeof SLAB_FROM_BELOW,
): string[] {
  const { x, width } = slabExtent(canvas.geometry);
  const { line, lineShade, joint } = canvas.tokens;
  const height = canvas.geometry.slab / 2 + LAP;
  const seam = rect(x, cut - JOINT / 2, width, JOINT, joint);
  if (side === SLAB_FROM_ABOVE) return [rect(x, cut - height, width, height + SPILL, line, 2), seam];
  return [
    rect(x, cut - SPILL, width, height + SPILL, lineShade, 2),
    rect(x, cut - SPILL, width, height + SPILL - SIDE, line),
    seam,
  ];
}

/** The seam between the shelf of the house and the concrete under it: each of the two images holds its half. */
export function drawSeam({ geometry, tokens }: ImageCanvas, cut: number): string {
  const { x, width } = slabExtent(geometry);
  return rect(x, cut - JOINT / 2, width, JOINT, tokens.concreteJoint);
}

/** The whole slab under the last floor. */
function drawShelf(canvas: ImageCanvas): string[] {
  const { geometry, tokens } = canvas;
  const { x, width } = slabExtent(geometry);
  const room = roomRect(geometry);
  const y = room.y + room.height - LAP;
  const cut = floorHeight(geometry) + SHELF;
  const height = cut - JOINT / 2 - y;
  return [
    rect(x, y, width, height, tokens.lineShade, 2),
    rect(x, y, width, height - SIDE, tokens.line, 2),
    drawSeam(canvas, cut),
  ];
}

function slabExtent({ left, right, ledge }: Layout): { readonly x: number; readonly width: number } {
  return { x: left - ledge, width: right - left + ledge * 2 };
}

/** The frame of a floor; the last one stands on the shelf of the whole house. */
export function drawWalls(canvas: ImageCanvas, basement: boolean): string[] {
  const { left, right, wall } = canvas.geometry;
  const { line, lineShade } = canvas.tokens;
  const height = floorHeight(canvas.geometry);
  const inner = shaftRect(canvas.geometry).x - wall;
  return [
    rect(left, 0, wall + LAP, height, line),
    rect(inner - LAP, 0, wall + LAP * 2, height, line),
    rect(right - wall - LAP, 0, wall + LAP, height, line),
    rect(right - SIDE, 0, SIDE, height, lineShade),
    ...drawSlabHalf(canvas, 0, SLAB_FROM_BELOW),
    ...(basement ? drawShelf(canvas) : drawSlabHalf(canvas, height, SLAB_FROM_ABOVE)),
    ...[roomRect(canvas.geometry), shaftRect(canvas.geometry)].map((opening) => drawTrim(canvas, opening)),
  ];
}

/** Lies on the frame and, like the walls, over the very edge of the opening. */
function drawTrim({ tokens }: ImageCanvas, { x, y, width, height }: Rect): string {
  const shift = TRIM / 2 - LAP;
  const [from, to] = [
    { x: x - shift, y: y - shift },
    { x: x + width + shift, y: y + height + shift },
  ];
  return stroke(`M${from.x} ${from.y}H${to.x}V${to.y}H${from.x}Z`, tokens.trim, TRIM, { "stroke-linejoin": "miter" });
}
