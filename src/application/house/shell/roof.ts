import { describeOwner, type Profile } from "../../../domain/profile.js";
import type { ImageCanvas } from "../kit/image-canvas.js";
import { rect } from "../kit/shapes.js";
import { shaftRect, textColumn } from "../layout.js";
import { drawAntenna, drawVent } from "./rooftop.js";
import { drawSign } from "./sign.js";
import { drawSky } from "./sky.js";
import { drawTopLine } from "./top-line.js";
import { SLAB_FROM_ABOVE, drawSlabHalf } from "./walls.js";

/** Small things stand between the outer wall and the sign, where the layout leaves enough room for them. */
const SIDE = { room: 30, axis: 10 } as const;

function headlineLines(text: string, lines: 1 | 2): string[] {
  const split = text.lastIndexOf(" ");
  return lines === 1 || split < 0 ? [text] : [text.slice(0, split), text.slice(split + 1)];
}

/** The sky with the owner's name, the headline as a rooftop sign, the cornice and the upper half of the first slab. */
export function renderRoof(canvas: ImageCanvas, profile: Profile): string {
  const { roof, left, right, slab, width } = canvas.geometry;
  const height = roof.height + slab / 2;
  const deck = roof.height - roof.cap;
  // The conduit of the shaft goes on inside of the outer post, so nothing else has to feed the sign.
  const shaft = shaftRect(canvas.geometry);
  const feed = shaft.x + shaft.width / 2;
  const hasSides = right - feed > SIDE.room;
  return canvas.render(height, describeOwner(profile), [
    ...drawSky(canvas, { deck, bottom: deck + roof.cap / 2 }),
    ...drawTopLine(canvas, profile),
    ...(hasSides ? [...drawVent(canvas, left + SIDE.axis, deck), ...drawAntenna(canvas, right - SIDE.axis, deck)] : []),
    ...drawSign(canvas, headlineLines(profile.headline, roof.lines), {
      from: width - feed,
      to: feed,
      beam: textColumn(canvas.geometry),
      baseline: deck - roof.truss,
      deck,
    }),
    ...drawCornice(canvas, deck),
    ...drawSlabHalf(canvas, height, SLAB_FROM_ABOVE),
  ]);
}

function drawCornice(canvas: ImageCanvas, deck: number): string[] {
  const { geometry, tokens } = canvas;
  const { roof, left, right } = geometry;
  const x = left - roof.overhang;
  const width = right - left + roof.overhang * 2;
  return [
    rect(x, deck, width, roof.cap, tokens.line, 3),
    rect(x + 2, deck + roof.cap - 3, width - 4, 3, tokens.lineShade, 1.5),
  ];
}
