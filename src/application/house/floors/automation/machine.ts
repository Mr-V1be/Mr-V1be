import { rounded } from "../../kit/outlines.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, group, path, rect, stroke } from "../../kit/shapes.js";
import { HIDDEN, SHOWN, shift } from "../../kit/states.js";
import { BELT_TOP, COLOR, STATION } from "./plan.js";
import { drawScreen } from "./screen.js";
import { EASE, EVENT, storyOf } from "./story.js";

const AXIS = STATION.machine;
export const HEAD = {
  x: AXIS - 60,
  y: 15,
  width: 120,
  height: 105,
  radius: 12,
  trim: 3,
  shoulder: 9,
  neck: 49,
} as const;
const HEAD_BOTTOM = HEAD.y + HEAD.height;
const SCREEN = { x: HEAD.x + 11, y: HEAD.y + 11, width: HEAD.width - 22, height: 62 } as const;
/** The part things ride through. The rails at its sides hold the shutters. */
const TUNNEL = { half: 40, rail: 5 } as const;
const SHUTTER = { width: 3.5, lift: 60 } as const;
const PANEL_ROW = { y: SCREEN.y + SCREEN.height + 12.5, inset: 12, lamp: 4.2, lampGap: 14 } as const;
const DIM = 0.28;

const mirrored = (draw: (side: 1 | -1) => string): readonly string[] => ([-1, 1] as const).map(draw);

/**
 * Seen from the front a shutter is a thin strip. Both go up before the belt starts and close for the time of reading.
 */
function shutters(context: SceneContext): string {
  const up = shift(0, -SHUTTER.lift);
  const move = storyOf(context).change(
    up,
    [
      { ...EVENT.close, css: shift(0) },
      { ...EVENT.open, css: up },
    ],
    { easing: EASE.soft },
  );
  const top = HEAD_BOTTOM - 4;
  return group(
    mirrored((side) => {
      const x = AXIS + side * (TUNNEL.half + TUNNEL.rail + SHUTTER.width / 2) - SHUTTER.width / 2;
      return group([
        rect(x, top, SHUTTER.width, BELT_TOP - top, COLOR.metal),
        rect(x, BELT_TOP - 6, SHUTTER.width, 6, COLOR.copper),
      ]);
    }),
    { class: move },
  );
}

function tunnel(): string {
  const height = BELT_TOP - HEAD_BOTTOM;
  const hatch = { x: AXIS - 29, y: HEAD_BOTTOM + 11, width: 58, height: height - 22 } as const;
  const plate = { y: hatch.y + 7, width: 34, height: 12 } as const;
  const slits = [0, 1, 2].map((index) => `M${AXIS - 15} ${hatch.y + 25.5 + index * 5.5}h30`);
  return group([
    rect(AXIS - TUNNEL.half - TUNNEL.rail, HEAD_BOTTOM, (TUNNEL.half + TUNNEL.rail) * 2, height, COLOR.recess),
    rect(AXIS - TUNNEL.half, HEAD_BOTTOM, TUNNEL.half * 2, height, COLOR.body),
    rect(hatch.x, hatch.y, hatch.width, hatch.height, COLOR.panel, 5),
    ...mirrored((side) =>
      group(
        [hatch.y + 5.5, hatch.y + hatch.height - 5.5].map((y) =>
          circle(AXIS + side * (hatch.width / 2 - 5.5), y, 1.6, COLOR.seam),
        ),
      ),
    ),
    rect(AXIS - plate.width / 2, plate.y, plate.width, plate.height, COLOR.metal, 2.5),
    rect(AXIS - 11, plate.y + 3, 22, 2.2, COLOR.metalDark, 1.2),
    rect(AXIS - 11, plate.y + 6.8, 14, 2.2, COLOR.metalDark, 1.2),
    stroke(slits.join(""), COLOR.recess, 2.6),
  ]);
}

interface Lamp {
  readonly color: string;
  readonly lit: boolean;
  readonly loop?: string;
}

function lampRow(context: SceneContext): readonly string[] {
  const story = storyOf(context);
  const working = story.change(HIDDEN, [
    { ...EVENT.recognise, css: SHOWN },
    { from: EVENT.read.to, to: EVENT.ready.to, css: HIDDEN },
  ]);
  const done = story.change(SHOWN, [
    { ...EVENT.clear, css: HIDDEN },
    { ...EVENT.ready, css: SHOWN },
  ]);
  const lamps: readonly Lamp[] = [
    { color: COLOR.blue, lit: true },
    { color: COLOR.yellow, lit: true, loop: working },
    { color: COLOR.green, lit: false, loop: done },
  ];
  return lamps.map(({ color, lit, loop }, index) => {
    const x = HEAD.x + PANEL_ROW.inset + PANEL_ROW.lamp + index * PANEL_ROW.lampGap;
    return group([
      circle(x, PANEL_ROW.y, PANEL_ROW.lamp + 1.6, COLOR.recess),
      circle(x, PANEL_ROW.y, PANEL_ROW.lamp, color, { opacity: DIM }),
      circle(x, PANEL_ROW.y, PANEL_ROW.lamp, color, { class: loop, opacity: lit ? undefined : 0 }),
    ]);
  });
}

function head(context: SceneContext): string {
  const right = HEAD.x + HEAD.width;
  const shoulder = HEAD_BOTTOM - HEAD.shoulder;
  const louvers = [-4.6, 0, 4.6].map((dy) => `M${right - PANEL_ROW.inset - 29} ${PANEL_ROW.y + dy}h29`);
  return group([
    rect(AXIS - 40, HEAD.y - 5, 80, 8, COLOR.panel, 3),
    path(`M${HEAD.x} ${shoulder}H${right}L${AXIS + HEAD.neck} ${HEAD_BOTTOM}H${AXIS - HEAD.neck}z`, COLOR.recess),
    rect(HEAD.x, shoulder - HEAD.trim, HEAD.width, HEAD.trim, COLOR.copper),
    path(
      rounded({ x: HEAD.x, y: HEAD.y, width: HEAD.width, height: shoulder - HEAD.trim - HEAD.y }, [
        HEAD.radius,
        HEAD.radius,
        0,
        0,
      ]),
      COLOR.body,
    ),
    ...drawScreen(context, SCREEN),
    ...lampRow(context),
    stroke(louvers.join(""), COLOR.seam, 2.6),
  ]);
}

/** Everything that hides the things inside: shutters, tunnel and head, from the back to the front. */
export function drawMachine(context: SceneContext): readonly string[] {
  return [shutters(context), tunnel(), head(context)];
}
