import { PALETTE } from "../../../kit/palette.js";
import type { SceneContext } from "../../../kit/scene.js";
import { circle, group, path, rect } from "../../../kit/shapes.js";
import { turn } from "../../../kit/states.js";
import type { Span } from "../../../kit/timeline.js";
import { panel } from "../grid.js";
import { cells, dots, spread, type Point } from "../marks.js";
import { LIGHT, TONE } from "../palette.js";
import { BEAT, CALM, glow } from "../story.js";
import { drawFrame, drawPanel } from "./frame.js";

const BLADES = {
  count: 6,
  gap: 2,
  lampY: 7,
  handle: { y: 14, width: 2.4, height: 20 },
  slitRows: [0, 1, 2, 3],
} as const;
/** The blades take the work one after another. */
const STAGGER = 0.12;

function drawBlades(context: SceneContext, unit: number, units: number): readonly string[] {
  const box = panel("compute", unit, units);
  const pitch = (box.width + BLADES.gap) / BLADES.count;
  const width = pitch - BLADES.gap;
  const xs = Array.from({ length: BLADES.count }, (_, index) => box.x + index * pitch);
  const lampY = box.y + BLADES.lampY;
  const { handle } = BLADES;
  const handleAt = (x: number): Point => [x + (width - handle.width) / 2, box.y + handle.y];
  const taken = (index: number, { from, to }: Span): Span => ({
    from: from + index * STAGGER,
    to: to - (BLADES.count - 1 - index) * STAGGER,
  });
  return [
    ...xs.map((x) => rect(x, box.y, width, box.height, TONE.face, 2)),
    cells(xs.map(handleAt), handle.width, handle.height, TONE.mark),
    cells(
      BLADES.slitRows.flatMap((row) => xs.map((x) => [x + 2, box.y + box.height - 19 + row * 4.4] as const)),
      width - 4,
      2,
      TONE.bay,
    ),
    dots(
      xs.map((x) => [x + width / 2, lampY]),
      3,
      LIGHT[context.theme].lamp,
    ),
    ...xs.map((x, index) =>
      group(
        [
          circle(x + width / 2, lampY, 4.4, PALETTE.green, { opacity: 0.35 }),
          circle(x + width / 2, lampY, 2, PALETTE.white),
          cells([handleAt(x)], handle.width, handle.height, PALETTE.green),
        ],
        {
          opacity: 0,
          class: glow(context, taken(index, BEAT.compute), taken(index, BEAT.reply)),
        },
      ),
    ),
  ];
}

const FAN = { count: 3, radius: 10.4, hub: 2.8, blades: 5, seconds: CALM } as const;

function drawFan(context: SceneContext, x: number, y: number): readonly string[] {
  const { radius: r, blades } = FAN;
  const blade =
    `M0 0C${-r * 0.5} ${-r * 0.35} ${-r * 0.45} ${-r * 0.86} 0 ${-r * 0.86}` +
    `C${r * 0.16} ${-r * 0.6} ${r * 0.1} ${-r * 0.25} 0 0Z`;
  const spin = context.motion.loop({ 0: turn(0), 100: turn(360) }, { seconds: FAN.seconds, easing: "linear" });
  const wheel = [
    // The empty circle makes the axis of the wheel the center of its box, around which it turns.
    circle(0, 0, r, "none"),
    ...Array.from({ length: blades }, (_, index) =>
      path(blade, TONE.mark, { transform: `rotate(${(360 / blades) * index})` }),
    ),
  ];
  return [
    circle(x, y, r, TONE.bay),
    group([group(wheel, { class: spin })], { transform: `translate(${x} ${y})` }),
    circle(x, y, FAN.hub, TONE.face),
  ];
}

function drawFans(context: SceneContext, unit: number): readonly string[] {
  const box = panel("compute", unit, 2);
  return [
    rect(box.x, box.y, box.width, box.height, TONE.faceDark, 2),
    ...spread(box.x + 1, box.x + box.width - 1, FAN.count).flatMap((x) => drawFan(context, x, box.y + box.height / 2)),
  ];
}

function drawServer(context: SceneContext, unit: number): readonly string[] {
  const box = panel("compute", unit);
  return [
    ...drawPanel(box),
    cells(
      [0, 1, 2].map((row) => [box.x + 8, box.y + 2.9 + row * 3.3]),
      34,
      1.6,
      TONE.bay,
    ),
    dots(
      [14, 20].map((shift) => [box.x + box.width - shift, box.y + box.height / 2]),
      2.6,
      LIGHT[context.theme].lamp,
    ),
  ];
}

export function drawCompute(context: SceneContext): readonly string[] {
  return [
    ...drawFrame("compute"),
    ...drawBlades(context, 0, 4),
    ...[4, 5, 8, 9, 10].flatMap((unit) => drawServer(context, unit)),
    ...drawFans(context, 6),
  ];
}
