import { clipped } from "../../kit/clip.js";
import { check } from "../../kit/marks.js";
import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, group, rect, stroke } from "../../kit/shapes.js";
import { HIDDEN, SHOWN, shift, zoom } from "../../kit/states.js";
import { becomes } from "../../kit/timeline.js";
import { SCREEN, STATUS_BAR, type Phone } from "./device.js";
import { WORDS, line } from "./lettering.js";
import { MASTER, SALON } from "./palette.js";
import { BEATS, storyOf } from "./story.js";

const COLORS = {
  page: "#171920",
  bar: "#20232D",
  line: "#2C303C",
  block: "#2A2E3B",
  text: PALETTE.cream,
  muted: "#8F96A8",
  quiet: "#5A6176",
} as const;
const TITLE = { role: "display", size: 15, letterSpacing: -0.01 } as const;
const HEADER = { middle: STATUS_BAR.ios + 11 } as const;
const HOURS = { top: 38, height: 35, label: 18 } as const;
/** The lane of the bookings to the right of the hours. */
const LANE = { x: 22, width: 67 } as const;
const BLOCK = { inset: 1.5, height: 32, radius: 5, edge: 3, text: 6, first: 9.2, second: 22.8 } as const;
const TABS = { top: HOURS.top + HOURS.height * 4 + 1, height: 18 } as const;

const rowTop = (row: number) => HOURS.top + HOURS.height * row + BLOCK.inset;

/** Bookings of other clients; only the shape of their texts matters. */
const OTHERS = [
  { row: 0, accent: PALETTE.blue, lines: [36, 26] },
  { row: 2, accent: SALON.done, lines: [42, 30] },
  { row: 3, accent: PALETTE.yellow, lines: [30, 38] },
] as const;
const NEW_ROW = 1;
/**
 * Seconds of one change in the row: the old visit goes out before its hour is called free, so their words never shine
 * through each other; the new one lands on the free hour and covers it.
 */
const ROW = { goes: 0.3, frees: 0.2, lands: 0.7 } as const;

function otherBooking({ row, accent, lines }: (typeof OTHERS)[number]): string {
  const top = rowTop(row);
  return group([
    rect(LANE.x, top, LANE.width, BLOCK.height, COLORS.block, BLOCK.radius),
    rect(LANE.x + 3.4, top + 5, BLOCK.edge, BLOCK.height - 10, accent, BLOCK.edge / 2),
    rect(LANE.x + 11, top + BLOCK.first - 0.2, lines[0], 4.2, COLORS.muted, 2.1),
    rect(LANE.x + 11, top + BLOCK.second - 3.4, lines[1], 3.4, COLORS.quiet, 1.7),
  ]);
}

function freeSlot(context: SceneContext): string {
  const top = rowTop(NEW_ROW);
  const middle = top + BLOCK.height / 2;
  const free = storyOf(context.motion).change(HIDDEN, [
    becomes(SHOWN, BEATS.clear + ROW.goes, ROW.frees),
    becomes(HIDDEN, BEATS.land + ROW.lands),
  ]);
  const slot = [
    rect(LANE.x + 0.6, top + 0.6, LANE.width - 1.2, BLOCK.height - 1.2, "none", BLOCK.radius, {
      stroke: COLORS.quiet,
      "stroke-width": 1.2,
      "stroke-dasharray": "4 3",
    }),
    line(context, "Free", LANE.x + BLOCK.text, middle, COLORS.muted),
  ];
  return group(slot, { class: free, opacity: 0 });
}

/**
 * The booking made on the first two phones lands in its free hour and gets a mark; the next day it goes out and leaves
 * the hour to another one.
 */
function newBooking(context: SceneContext): string {
  const story = storyOf(context.motion);
  const top = rowTop(NEW_ROW);
  const x = LANE.x + BLOCK.text;
  const mark = { x: LANE.x + LANE.width - 8.5, y: top + BLOCK.first } as const;
  const lands = story.change(`${SHOWN};${shift(0)}`, [
    becomes(`${HIDDEN};${shift(0)}`, BEATS.clear, ROW.goes),
    becomes(`${SHOWN};${shift(LANE.width + 8)}`, BEATS.rewind),
    becomes(`${SHOWN};${shift(0)}`, BEATS.land, ROW.lands),
  ]);
  const marked = story.change(zoom(1), [becomes(zoom(0), BEATS.rewind), becomes(zoom(1), BEATS.mark, 0.35)]);
  return group(
    [
      rect(LANE.x, top, LANE.width, BLOCK.height, SALON.orange, BLOCK.radius),
      line(context, "Haircut", x, top + BLOCK.first, SALON.onOrange),
      line(context, "10:00 AM", x, top + BLOCK.second, SALON.onOrange),
      group([circle(mark.x, mark.y, 5, SALON.onOrange), check(mark.x, mark.y, 2.35, SALON.peach, 1.5)], {
        class: marked,
      }),
    ],
    { class: lands },
  );
}

function hours(context: SceneContext): string[] {
  return ["9", "10", "11", "12"].flatMap((hour, row) => [
    rect(LANE.x, HOURS.top + HOURS.height * row - 0.4, SCREEN.width - LANE.x, 0.8, COLORS.line),
    line(context, hour, HOURS.label, rowTop(row) + BLOCK.first, COLORS.muted, WORDS, "end"),
  ]);
}

function header(context: SceneContext): string[] {
  const face = { x: LANE.x + LANE.width - 7.5, y: HEADER.middle } as const;
  return [
    line(context, "Wed 25", 7, HEADER.middle, COLORS.text, TITLE),
    circle(face.x, face.y, 7.5, SALON.peach),
    line(context, MASTER, face.x, face.y, SALON.onOrange, { role: "display", size: 7.5 }, "middle"),
  ];
}

/** Calendar, bookings, clients, more. */
const TAB_SIGNS: readonly ((color: string) => string)[] = [
  (color) => stroke("M-4 -3h8v7h-8zM-4 -.4h8M-1.8 -4.6v1.4M1.8 -4.6v1.4", color, 1.5),
  (color) => stroke("M-1 -3h5M-1 .2h5M-1 3.4h5M-4 -3h.1M-4 .2h.1M-4 3.4h.1", color, 1.5),
  (color) => stroke("M0 -4a2.2 2.2 0 1 0 .01 0M-4 4c0 -2.4 1.6 -3.6 4 -3.6s4 1.2 4 3.6", color, 1.5),
  (color) => [-3.4, 0, 3.4].map((x) => circle(x, 0, 1.1, color)).join(""),
];

function tabs(): string[] {
  const step = SCREEN.width / TAB_SIGNS.length;
  return [
    rect(0, TABS.top, SCREEN.width, SCREEN.height - TABS.top, COLORS.bar),
    ...TAB_SIGNS.map((sign, index) =>
      group([sign(index === 0 ? SALON.orange : COLORS.muted)], {
        transform: `translate(${(index + 0.5) * step} ${TABS.top + TABS.height / 2 - 0.5})`,
      }),
    ),
  ];
}

/** The calendar of the master: the other end of the conversation with the bot. */
export const schedule: Phone = {
  platform: "ios",
  screen(context, bars) {
    const lane = { x: LANE.x, y: HOURS.top, width: SCREEN.width - LANE.x, height: TABS.top - HOURS.top };
    return [
      rect(0, 0, SCREEN.width, SCREEN.height, COLORS.page),
      ...header(context),
      ...hours(context),
      ...OTHERS.map(otherBooking),
      clipped(context, lane, [freeSlot(context), newBooking(context)]),
      ...tabs(),
      bars.status(COLORS.text),
      bars.gesture(COLORS.text),
    ];
  },
};
