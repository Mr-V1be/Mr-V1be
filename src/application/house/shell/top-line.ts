import type { Profile } from "../../../domain/profile.js";
import { assertWidth } from "../kit/fit.js";
import type { ImageCanvas } from "../kit/image-canvas.js";
import { box, circle, stroke } from "../kit/shapes.js";
import { breathe } from "../kit/states.js";
import { textColumn, type Rect } from "../layout.js";

/** The tag is a small sister of the buttons under the house: a face with its darker side below. */
const TAG = { height: 1.8, radius: 0.55, depth: 3 } as const;
/** Parts of the tag in the size of its text. */
const PARTS = { pad: 0.68, dot: 0.28, gap: 0.45, arrow: 0.52 } as const;
const ARROW_WIDTH = 2.2;
/** From the baseline up to the middle of the letters, in the size of the text. */
const MIDDLE = 0.35;

/**
 * The owner's name, and a tag that invites to write: the whole roof is a link. Both keep to the edges of the texts
 * below.
 */
export function drawTopLine(canvas: ImageCanvas, { owner, availability }: Profile): string[] {
  const { geometry, tokens } = canvas;
  const { small: size, smallBaseline: baseline } = geometry.roof;
  const style = { role: "heading", size } as const;
  const column = textColumn(geometry);
  const pad = size * PARTS.pad;
  const gap = size * PARTS.gap;
  const dot = size * PARTS.dot;
  const arrow = size * PARTS.arrow;
  const label = canvas.measure(availability, style);
  const width = pad * 2 + dot * 2 + gap * 2 + label + arrow;
  const middle = baseline - size * MIDDLE;
  const face: Rect = {
    x: column.to - width,
    y: middle - (size * TAG.height) / 2,
    width,
    height: size * TAG.height,
  };
  const text = face.x + pad + dot * 2 + gap;
  const tip = text + label + gap + arrow;
  const taken = canvas.measure(owner.name, style) + gap + width;
  assertWidth(canvas, `${owner.name}. ${availability}`, taken, column.to - column.from);
  return [
    canvas.text(owner.name, column.from, baseline, style, tokens.onSky),
    box({ ...face, y: face.y + TAG.depth }, tokens.tag.side, size * TAG.radius),
    box(face, tokens.tag.face, size * TAG.radius),
    circle(face.x + pad + dot, middle, dot, tokens.online, { class: breathe(canvas.motion) }),
    canvas.text(availability, text, baseline, style, tokens.onSky),
    stroke(
      `M${tip - arrow} ${middle}H${tip}M${tip - arrow / 2} ${middle - arrow / 2}` +
        `L${tip} ${middle}L${tip - arrow / 2} ${middle + arrow / 2}`,
      tokens.onSky,
      ARROW_WIDTH,
    ),
  ];
}
