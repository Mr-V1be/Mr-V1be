import { PALETTE } from "../../../kit/palette.js";
import type { SceneContext } from "../../../kit/scene.js";
import { FLAT_ENDS, circle, group, rect, stroke } from "../../../kit/shapes.js";
import { panel } from "../grid.js";
import { cells, dots, lines, spread, type Point } from "../marks.js";
import { LIGHT, TONE, linesOf } from "../palette.js";
import { layRoute } from "../route.js";
import { drawSpark } from "../spark.js";
import { BEAT, glow } from "../story.js";
import { drawFrame, drawPanel } from "./frame.js";

const PORTS = { count: 8, inset: 7, size: 5.4 } as const;
const PLUG = { width: 3.8, height: 4 } as const;
const CORDS = { width: 2.4, colors: [PALETTE.blue, PALETTE.orange, PALETTE.cream, PALETTE.green] } as const;
/** Everything goes through the switch: the house uses the cords on the right, the servers those on the left. */
const BUSY = [
  { port: 5, purpose: "request", span: BEAT.requestIn, way: "down" },
  { port: 1, purpose: "request", span: BEAT.requestOut, way: "up" },
  { port: 0, purpose: "answer", span: BEAT.answerIn, way: "down" },
  { port: 4, purpose: "answer", span: BEAT.answerOut, way: "up" },
] as const;

/** The switch below, the patch panel above, and short cords of one length between them. */
function drawPatching(context: SceneContext, unit: number, units: number): readonly string[] {
  const upper = panel("network", unit);
  const lower = panel("network", unit + units - 1);
  const xs = spread(upper.x + PORTS.inset, upper.x + upper.width - PORTS.inset, PORTS.count);
  const [from, to] = [upper.y + upper.height - 5, lower.y + 5];
  const atEnds = (width: number, height: number) =>
    [from, to].flatMap((y) => xs.map((x): Point => [x - width / 2, y - height / 2]));
  const lineOf = linesOf(context.tokens);
  const lamps = xs.map((x): Point => [x, lower.y + 11]);
  return [
    ...drawPanel(upper),
    ...drawPanel(lower),
    cells(
      xs.map((x) => [x - 2, upper.y + 3]),
      4,
      1.6,
      TONE.mark,
    ),
    cells(atEnds(PORTS.size, PORTS.size), PORTS.size, PORTS.size, TONE.bay),
    ...CORDS.colors.map((color, index) =>
      lines(
        xs
          .filter((_, port) => port % CORDS.colors.length === index)
          .map((x) => [
            [x, from],
            [x, to],
          ]),
        color,
        CORDS.width,
        FLAT_ENDS,
      ),
    ),
    ...BUSY.map(({ port, purpose, span, way }) => {
      const cord: readonly Point[] = [
        [xs[port] ?? 0, from],
        [xs[port] ?? 0, to],
      ];
      return drawSpark(context, {
        route: layRoute(way === "down" ? cord : cord.toReversed()),
        color: lineOf[purpose].tube,
        span,
        fade: PORTS.size,
      });
    }),
    cells(atEnds(PLUG.width, PLUG.height), PLUG.width, PLUG.height, PALETTE.metal),
    dots(lamps, 2.4, LIGHT[context.theme].lamp),
    group([dots(lamps, 6, PALETTE.green, { opacity: 0.35 }), dots(lamps, 3, PALETTE.white)], {
      opacity: 0,
      class: glow(context, BEAT.switchIn, BEAT.switchOut),
    }),
  ];
}

const COIL = { insets: [3, 6.6, 10.2], width: 1.8, hook: 5 } as const;

/** Spare fiber wound around two hooks. */
function drawCoil(unit: number): readonly string[] {
  const box = panel("network", unit, 2);
  const turns = COIL.insets.map((inset) =>
    rect(box.x + inset, box.y + inset, box.width - inset * 2, box.height - inset * 2, "none", box.height / 2 - inset, {
      stroke: PALETTE.yellow,
      "stroke-width": COIL.width,
    }),
  );
  const hooks = [box.x + box.height / 2, box.x + box.width - box.height / 2];
  return [...turns, ...hooks.map((x) => rect(x - COIL.hook / 2, box.y, COIL.hook, box.height / 2 + 2, TONE.face, 1.5))];
}

function drawRouter(context: SceneContext, unit: number): readonly string[] {
  const box = panel("network", unit);
  const ports = spread(box.x + 34, box.x + box.width - 7, 4);
  return [
    ...drawPanel(box),
    rect(box.x + 8, box.y + 3.5, 20, box.height - 7, TONE.bay, 1),
    dots(
      [12.5, 18, 23.5].map((shift) => [box.x + shift, box.y + box.height / 2]),
      2.4,
      LIGHT[context.theme].lamp,
    ),
    cells(
      ports.map((x) => [x - PORTS.size / 2, box.y + box.height / 2 - PORTS.size / 2]),
      PORTS.size,
      PORTS.size,
      TONE.bay,
    ),
  ];
}

const BATTERY = { x: 26, width: 36, bars: 5, bar: 4.6 } as const;

function drawPower(unit: number): readonly string[] {
  const box = panel("network", unit, 2);
  const [x, y] = [box.x + 15, box.y + box.height / 2];
  const bars = spread(box.x + BATTERY.x + 1.5, box.x + BATTERY.x + BATTERY.width - 1.5, BATTERY.bars);
  return [
    ...drawPanel(box),
    circle(x, y, 6, TONE.bay),
    stroke(`M${x} ${y - 3}v3`, PALETTE.green, 1.6),
    rect(box.x + BATTERY.x, box.y + 7, BATTERY.width, box.height - 14, TONE.bay, 2),
    cells(
      bars.map((bar) => [bar - BATTERY.bar / 2, box.y + 10]),
      BATTERY.bar,
      box.height - 20,
      PALETTE.green,
    ),
  ];
}

export function drawNetwork(context: SceneContext): readonly string[] {
  return [
    ...drawFrame("network"),
    ...drawPatching(context, 0, 5),
    ...drawCoil(5),
    ...drawRouter(context, 7),
    ...drawRouter(context, 8),
    ...drawPower(9),
  ];
}
