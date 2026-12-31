import { PALETTE } from "../../../kit/palette.js";
import type { SceneContext } from "../../../kit/scene.js";
import { group, path } from "../../../kit/shapes.js";
import { HIDDEN, SHOWN, stretch } from "../../../kit/states.js";
import { becomes } from "../../../kit/timeline.js";
import type { Rect } from "../../../layout.js";
import { HANDOVER_SECONDS, handOver } from "../handover.js";
import { ACT, changeInAct } from "../story.js";

/** Occupancy for thirty days in percents and revenue for the same days in dollars. */
const OCCUPANCY = [
  51.2, 28.1, 38.7, 45.6, 50.1, 54.4, 61.3, 46.4, 31, 40.8, 44, 48.8, 62.4, 57, 50.7, 32.6, 47.5, 45.1, 48.5, 56.2, 61,
  43.5, 30.2, 45.1, 47.7, 51.5, 56.5, 56.2, 45.6, 32,
] as const;
export const REVENUE = [
  379, 283, 1145, 1799, 1313, 1121, 1544, 866, 459, 754, 1536, 1704, 1640, 730, 826, 802, 969, 1057, 1616, 2047, 930,
  180, 483, 1416, 1201, 1209, 2007, 1265, 76,
] as const;

const BAR = "#E2590B";
/** The chart grows in a wave from the left: groups of days start one after another. */
const WAVE = { days: 5, delay: 0.07, seconds: 0.6 } as const;

export interface Columns {
  readonly left: number;
  readonly base: number;
  readonly step: number;
  readonly width: number;
  readonly corner: number;
  /** Height of one percent or one dollar. */
  readonly unit: number;
}

export const times = <T>(count: number, make: (index: number) => T): T[] =>
  Array.from({ length: count }, (_, index) => make(index));

/** Path data for every day. */
export function columns(
  days: readonly number[],
  { left, base, step, width, corner, unit }: Columns,
): readonly string[] {
  return days.map(
    (value, index) =>
      `M${left + index * step} ${base}v${corner - value * unit}q0-${corner} ${corner}-${corner}` +
      `h${width - corner * 2}q${corner} 0 ${corner} ${corner}V${base}z`,
  );
}

export interface ReportPage {
  /** Pictures: the switch with the other half pressed and the empty chart. */
  readonly pressed: string;
  readonly axes: string;
  readonly switchBox: Rect;
  /** Everything inside it belongs to the table and gives its place to the chart. */
  readonly tableBox: Rect;
  readonly occupancy: Columns;
}

/** The switch answers at once, the table leaves, the axes come and the columns grow. */
export function turnTableIntoChart(context: SceneContext, act: number, page: ReportPage): readonly string[] {
  const days = columns(OCCUPANCY, page.occupancy);
  const waves = times(Math.ceil(days.length / WAVE.days), (index) => {
    const grows = becomes(stretch(1), ACT.reply + HANDOVER_SECONDS, WAVE.seconds);
    const grow = changeInAct(context, act, stretch(0), [grows], ACT.siteAway, index * WAVE.delay);
    return path(days.slice(index * WAVE.days, (index + 1) * WAVE.days).join(""), BAR, {
      class: grow,
      style: "transform-origin:50% 100%",
    });
  });
  const pressed = changeInAct(context, act, HIDDEN, [becomes(SHOWN, ACT.reply)], ACT.siteAway);
  return [
    group([context.picture(page.pressed, page.switchBox)], { class: pressed, opacity: 0 }),
    ...handOver(context, act, page.tableBox, PALETTE.white, ACT.reply, [
      context.picture(page.axes, page.tableBox),
      ...waves,
    ]),
  ];
}
