import { clipped } from "../../kit/clip.js";
import type { SceneContext } from "../../kit/scene.js";
import { FLAT_ENDS, circle, group, path, rect, stroke } from "../../kit/shapes.js";
import { shift, turn } from "../../kit/states.js";
import { BELT_TOP, COLOR, FLOOR, PITCH, ROLLER_GAP, STATION } from "./plan.js";
import { ride } from "./story.js";

/** Lugs of the belt: `perPitch` of them pass in one step, `around` of them sit on a full turn of the end drum. */
const LUG = { perPitch: 7, around: 5, width: 4.4, height: 1.7 } as const;
const LUG_GAP = PITCH / LUG.perPitch;
const RADIUS = (LUG_GAP * LUG.around) / (2 * Math.PI);
/** The rollers make whole turns in one step, and their rim runs as fast as the belt lying on it. */
const ROLLER = { turns: 2, clearance: 4, hub: 1.5, holes: 3, hole: 1.25, holesAt: 3.7 } as const;
const ROLLER_RADIUS = PITCH / (2 * Math.PI * ROLLER.turns);

const BELT = { top: BELT_TOP, middle: BELT_TOP + RADIUS, bottom: BELT_TOP + RADIUS * 2 } as const;

/** The axis of the end drum: its rim touches the left edge of the scene. */
const START = RADIUS;
/** Two posts carry the machine and reach its bottom, one carries only the free end of the belt. */
const POSTS = [
  { x: STATION.inlet, machine: false },
  { x: STATION.machine - ROLLER_GAP, machine: true },
  { x: STATION.machine + ROLLER_GAP, machine: true },
] as const;
const POST = { width: 12, foot: 26 } as const;
const CLAMP = { width: 20, over: 2.5, under: 4, bolt: 1.9, bolts: 9 } as const;
/** The drive hangs under the belt. */
const DRIVE = { x: STATION.queue, width: 38, height: 17 } as const;

function lugs(context: SceneContext, end: number): string {
  const height = RADIUS * 2 + 2;
  const band = { x: START, y: BELT.top - 1, width: end - START, height };
  const drum = { x: START - RADIUS - 1, y: BELT.top - 1, width: RADIUS + 1, height };
  const count = Math.ceil((end - START) / LUG_GAP) + LUG.perPitch;
  const row = (y: number, first: number) =>
    stroke(
      Array.from(
        { length: count + 1 },
        (_, index) => `M${first + index * LUG_GAP - LUG.width / 2} ${y}h${LUG.width}`,
      ).join(""),
      COLOR.lug,
      LUG.height,
      FLAT_ENDS,
    );
  const inset = LUG.height / 2;
  const onDrum = Array.from({ length: LUG.around }, (_, index) =>
    rect(START - LUG.width / 2, BELT.top, LUG.width, LUG.height, COLOR.lug, 0, {
      transform: `rotate(${(-360 / LUG.around) * index} ${START} ${BELT.middle})`,
    }),
  );
  return group([
    clipped(context, band, [
      group([row(BELT.top + inset, START - PITCH)], { class: ride(context, shift(0), shift(PITCH)) }),
      // Half a turn holds two and a half lugs, so the lower side is half a gap behind the upper one.
      group([row(BELT.bottom - inset, START + LUG_GAP / 2)], { class: ride(context, shift(0), shift(-PITCH)) }),
    ]),
    clipped(context, drum, [
      // The empty circle keeps the box of the group round its axis.
      group([circle(START, BELT.middle, RADIUS, "none"), ...onDrum], {
        class: ride(context, turn(0), turn((360 * LUG.perPitch) / LUG.around)),
      }),
    ]),
  ]);
}

function roller(x: number, spin: string): string {
  const holes = Array.from({ length: ROLLER.holes }, (_, index) => {
    const angle = (2 * Math.PI * index) / ROLLER.holes - Math.PI / 2;
    return circle(
      x + Math.cos(angle) * ROLLER.holesAt,
      BELT.middle + Math.sin(angle) * ROLLER.holesAt,
      ROLLER.hole,
      COLOR.recess,
    );
  });
  return group(
    [circle(x, BELT.middle, ROLLER_RADIUS, COLOR.copper), circle(x, BELT.middle, ROLLER.hub, COLOR.recess), ...holes],
    { class: spin },
  );
}

function post(x: number, machine: boolean): string {
  const top = BELT.top + CLAMP.over;
  const height = BELT.bottom + CLAMP.under - top;
  const reach = machine ? BELT.top - 1 : BELT.middle;
  return group([
    rect(x - POST.width / 2, reach, POST.width, FLOOR - reach, COLOR.body),
    rect(x - CLAMP.width / 2, top, CLAMP.width, height, COLOR.panel, 3),
    ...[-1, 1].map((side) => circle(x, top + height / 2 + (side * CLAMP.bolts) / 2, CLAMP.bolt, COLOR.metal)),
    rect(x - POST.foot / 2, FLOOR - 5, POST.foot, 5, COLOR.body, 2),
  ]);
}

function drive(): string {
  const { x, width, height } = DRIVE;
  const top = BELT.bottom + 3;
  const fins = [0, 1, 2, 3].map((index) => `M${x - 5.5 + index * 5} ${top + 4.5}v${height - 9}`);
  return group([
    ...[-1, 1].map((side) => rect(x + side * 11 - 2.5, BELT.bottom - 1, 5, 6, COLOR.metalDark)),
    rect(x - width / 2, top + 3.5, 6, height - 7, COLOR.metalDark, 2),
    rect(x - width / 2 + 4, top, width - 4, height, COLOR.body, 4),
    stroke(fins.join(""), COLOR.seam, 2),
  ]);
}

/** Draws the belt from its left drum to `end`, where the front of the archive hides it. */
export function drawBelt(context: SceneContext, end: number): readonly string[] {
  const spin = ride(context, turn(0), turn(360 * ROLLER.turns));
  const count = Math.floor((end - ROLLER.clearance - ROLLER_RADIUS - STATION.inlet) / ROLLER_GAP) + 1;
  const axes = Array.from({ length: count }, (_, index) => STATION.inlet + index * ROLLER_GAP).filter((x) =>
    POSTS.every((covered) => covered.x !== x),
  );
  const inner = ROLLER_RADIUS + 0.35;
  return [
    drive(),
    path(`M${end} ${BELT.top}H${START}a${RADIUS} ${RADIUS} 0 0 0 0 ${RADIUS * 2}H${end}z`, COLOR.ink),
    path(`M${end} ${BELT.middle - inner}H${START}a${inner} ${inner} 0 0 0 0 ${inner * 2}H${end}z`, COLOR.recess),
    lugs(context, end),
    ...[START, ...axes].map((x) => roller(x, spin)),
    ...POSTS.map(({ x, machine }) => post(x, machine)),
  ];
}
