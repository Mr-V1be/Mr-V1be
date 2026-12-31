import type { SceneContext } from "../../../kit/scene.js";
import { drawCursor } from "../cursor.js";
import type { Sweep } from "../draft.js";
import { SCREEN } from "../frame.js";
import { plate, textLines, type Marks, type TextLine } from "../ink.js";
import type { Work } from "../work.js";
import { times, turnTableIntoChart, type ReportPage } from "./report.js";

const SITE = "web-compact-dashboard.webp";

const CARDS = {
  x: 12,
  y: 36,
  step: 70,
  width: 116,
  height: 62,
  radius: 8.7,
  values: [94, 77.5],
  labels: [61.3, 81.7],
  changes: [62.7, 71.7],
} as const;
const PANEL = { x: 136, y: 36, width: 234, height: 132, radius: 9.3 } as const;
const TABLE = { left: 146, right: 360, head: 69.7, first: 77, row: 21, days: 3 } as const;
/** Cells of the table as [from, to]: the head, a day and the total. */
const CELLS = {
  head: [
    [147, 168.7],
    [227, 276],
    [324.7, 359],
  ],
  day: [
    [147, 206.5],
    [243, 276],
    [331, 359],
  ],
  total: [
    [147, 215],
    [242.7, 276],
    [319.7, 359],
  ],
} as const;
const PAGE: ReportPage = {
  pressed: "web-compact-dashboard-switch.webp",
  axes: "web-compact-dashboard-axis.webp",
  switchBox: { x: 261, y: 40, width: 100, height: 20 },
  tableBox: { x: 139, y: 62, width: 228, height: 103 },
  occupancy: { left: 178, base: 148, step: 6, width: 4.5, corner: 1.2, unit: 1 },
};
/** Free of the word on the button and above the tallest column. */
const CHART_BUTTON = { x: 302, y: 54 } as const;

/** The title with the filter and the empty places for everything below them. */
function pageMarks(): Marks {
  const { x, y, step, width, height, radius, values } = CARDS;
  const cards = values.map((_, index) => plate(x, y + index * step, width, height, radius));
  return {
    title: textLines([[13.5, 71.8, 17]]),
    frame: [
      plate(274, 8, 96, 18, 6),
      "M356.5 16.1l2.5 2.5l2.5-2.5",
      ...cards,
      plate(PANEL.x, PANEL.y, PANEL.width, PANEL.height, PANEL.radius),
    ],
    text: textLines([[282, 340.7, 17]]),
  };
}

function cardMarks(): Marks {
  const { y, step, values, labels, changes } = CARDS;
  const top = (index: number) => y + index * step;
  return {
    title: textLines(values.map((end, index) => [21.2, end, top(index) + 31])),
    frame: values.map((_, index) => `M22.3 ${top(index) + 51.7}l4.7-4.7M22.8 ${top(index) + 47}h4.2v4.2`),
    text: textLines([
      ...labels.map((end, index): TextLine => [20, end, top(index) + 12.7]),
      ...changes.map((end, index): TextLine => [32.3, end, top(index) + 49.7]),
    ]),
  };
}

function panelMarks(): Marks {
  const { left, right, head, first, row, days } = TABLE;
  const lines = times(days + 1, (index) => first + index * row);
  const cells = [CELLS.head, ...times(days, () => CELLS.day), CELLS.total].flatMap((cell, index) =>
    cell.map(([from, to]): TextLine => [from, to, index === 0 ? head : first + row * (index - 0.5)]),
  );
  return {
    title: textLines([[148.5, 209.2, 50]]),
    frame: [
      plate(262, 41, 98, 18, 6),
      plate(311.3, 42.7, 47, 14.7, 4.7),
      ...lines.map((y) => `M${left} ${y}H${right}`),
    ],
    text: textLines([...cells, [274, 300.3, 50], [322, 347.7, 50]]),
  };
}

const sweeps: readonly Sweep[] = [
  {
    area: { x: CARDS.x - 2, y: 34, width: CARDS.width + 4, height: 136 },
    toward: "down",
    seconds: 0.6,
    tip: CARDS.x + CARDS.width + 2,
    lean: [120, 165],
    marks: cardMarks(),
  },
  {
    area: { x: PANEL.x - 2, y: 34, width: PANEL.width + 4, height: 136 },
    toward: "right",
    seconds: 0.7,
    tip: 171,
    lean: [165, 165],
    marks: panelMarks(),
  },
];

/** The same report on a phone: two numbers and one table, large enough to read. */
export const compactDashboard: Work = {
  images: [SITE, PAGE.pressed, PAGE.axes],
  printed: pageMarks(),
  sweeps,
  site: (context: SceneContext, act: number) => [
    context.picture(SITE, { x: 0, y: 0, width: SCREEN.width, height: SCREEN.height }),
    ...turnTableIntoChart(context, act, PAGE),
    drawCursor(context, act, { x: 330, y: SCREEN.height + 4 }, CHART_BUTTON),
  ],
};
