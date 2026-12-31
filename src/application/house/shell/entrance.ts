import type { Action } from "../../../domain/profile.js";
import { assertFits } from "../kit/fit.js";
import type { ImageCanvas } from "../kit/image-canvas.js";
import { box, group, rect } from "../kit/shapes.js";
import type { Rect } from "../layout.js";
import { drawGround } from "./ground.js";
import { ICONS, ICON_BOX } from "./icons.js";
import { JOINT } from "./walls.js";

/** `air`: the least distance from the edge of a key to what is written on it. */
const KEY = { radius: 13, depth: 6, well: 4, air: 8 } as const;
const ICON_GAP = 11;
const TILE = { icon: 16, label: 16 } as const;

/**
 * Buttons are separate images, because every one of them is a link. Side by side they make the foundation of the house.
 */
export function renderButton(
  canvas: ImageCanvas,
  action: Action,
  { index, count }: { index: number; count: number },
): string {
  const { geometry } = canvas;
  const { entrance } = geometry;
  const width = geometry.width / count;
  // The image starts in the middle of the seam under the shelf of the house.
  const top = JOINT / 2;
  const concrete = top + entrance.pad * 2 + entrance.button;
  const height = concrete + entrance.soil;
  const key: Rect = {
    x: entrance.margin,
    y: top + entrance.pad,
    width: width - entrance.margin * 2,
    height: entrance.button,
  };
  const cuts = Array.from({ length: count - 1 }, (_, at) => width * (at + 1));
  return canvas.renderWide(width, height, action.label, [
    // Drawn in the coordinates of the whole page and shifted, so the neighbours continue each other.
    group(drawGround(canvas, { concrete, bottom: height, cuts }), { transform: `translate(${-index * width} 0)` }),
    ...drawKey(canvas, action, key),
  ]);
}

/** A key sunk into the concrete: its well, its side and its face. */
function drawKey(canvas: ImageCanvas, action: Action, area: Rect): string[] {
  const { entrance } = canvas.geometry;
  const { radius, depth, well, air } = KEY;
  const tone = canvas.tokens.keys[action.tone];
  const face: Rect = { ...area, height: area.height - depth };
  const style = { role: "display", size: entrance.label, letterSpacing: -0.015 } as const;
  const tile = entrance.place === "tile";
  const label = tile ? action.short : action.label;
  assertFits(canvas, label, style, face.width - air * 2 - (tile ? 0 : entrance.icon + ICON_GAP));
  const labelWidth = canvas.measure(label, style);
  const left = face.x + (face.width - entrance.icon - ICON_GAP - labelWidth) / 2;
  const icon = tile
    ? { x: face.x + (face.width - entrance.icon) / 2, y: face.y + TILE.icon }
    : { x: left, y: face.y + (face.height - entrance.icon) / 2 };
  const text = tile
    ? { x: face.x + (face.width - labelWidth) / 2, y: face.y + face.height - TILE.label }
    : { x: left + entrance.icon + ICON_GAP, y: face.y + face.height / 2 + entrance.label * 0.35 };
  return [
    rect(
      area.x - well,
      area.y - well,
      area.width + well * 2,
      area.height + well * 2,
      canvas.tokens.concreteJoint,
      radius + well,
    ),
    box({ ...area, y: area.y + depth, height: area.height - depth }, tone.side, radius),
    box(face, tone.face, radius),
    group([ICONS[action.icon](canvas, tone.ink)], {
      transform: `translate(${icon.x} ${icon.y}) scale(${entrance.icon / ICON_BOX})`,
    }),
    canvas.text(label, text.x, text.y, style, tone.ink),
  ];
}
