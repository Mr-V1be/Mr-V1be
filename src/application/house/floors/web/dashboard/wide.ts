import type { SceneContext } from "../../../kit/scene.js";
import { drawCursor } from "../cursor.js";
import type { Sweep } from "../draft.js";
import { SCREEN } from "../frame.js";
import { ring } from "../../../kit/outlines.js";
import { joined, plate, textLines, type Marks, type TextLine } from "../ink.js";
import type { Work } from "../work.js";
import { REVENUE, columns, times, turnTableIntoChart, type Columns, type ReportPage } from "./report.js";

const SITE = "web-dashboard.webp";

const SIDEBAR = 66;
const NAV = {
  first: 15,
  step: 16,
  icon: 8.6,
  text: 20,
  ends: [44, 44.3, 38.3, 34.3, 42, 39.7, 41, 42],
  active: 6,
} as const;
const SELECTS = { x: 149, step: 76, y: 7, width: 72, height: 15, ends: [187, 263, 336.3] } as const;
const CARDS = {
  x: 75,
  step: 76,
  y: 27,
  width: 70,
  height: 48,
  labels: [117.3, 187.3, 267.3, 350],
  values: [111, 196, 257, 339],
  changes: [105.3, 177.7, 256.7, 333.3],
  before: [109, 188.7, 258.3, 337],
} as const;
const PANEL = { x: 75, step: 152, y: 80, width: 146, height: 91, radius: 7.3 } as const;
const SWITCH = { x: 82.3, y: 6.8, width: 56.7, height: 12.4, border: 0.9, half: 27.4 } as const;
const TABLE = { x: 82, y: 103, width: 132, height: 61, head: 13, row: 12, days: 3 } as const;
/** Cells of the table as [from, to]: the head, a day and the total. */
const CELLS = {
  head: [
    [87.8, 97],
    [120, 142],
    [157, 172],
    [179, 208.7],
  ],
  day: [
    [87.8, 115],
    [127, 142],
    [160.3, 172],
    [194, 208.7],
  ],
  total: [
    [87.8, 119],
    [126.7, 142],
    [154.3, 172],
    [186.7, 208.7],
  ],
} as const;
/** Columns of both charts stand on whole units, so they stay crisp: 3 wide with a gap of 1. */
const DAYS = { step: 4, width: 3, base: 154, corner: 0.8 } as const;
const PAGE: ReportPage = {
  pressed: "web-dashboard-switch.webp",
  axes: "web-dashboard-axis.webp",
  switchBox: { x: 156, y: 85, width: 60, height: 16 },
  tableBox: { x: 81, y: 102, width: 134, height: 63 },
  occupancy: { ...DAYS, left: 95, unit: 0.64 },
};
const MONEY: Columns = { ...DAYS, left: 247, unit: 0.02 };
const GRID = [154, 134, 114] as const;
/** Every third day is signed under the chart; the last three have one digit. */
const DATE_WIDTHS = [...times(7, () => 4.2), 1.4, 1.4, 1.4];
/** Free of the word on the button and above the tallest column. */
const CHART_BUTTON = { x: 183, y: 95 } as const;

const chevron = (x: number, y: number) => `M${x} ${y}l2 2l2-2`;

function sidebarMarks(): Marks {
  const { first, step, icon, text, ends, active } = NAV;
  return {
    frame: [
      `M${SIDEBAR} 0V${SCREEN.height}`,
      plate(4, first + active * step - 7, 57, 14, 4.7),
      ...ends.map((_, index) => plate(icon, first + index * step - 3.4, 6.8, 6.8, 1.6)),
      ring(13, 165.7, 5.3),
    ],
    text: textLines([
      ...ends.map((end, index): TextLine => [text, end, first + index * step]),
      [21.5, 56, 163.3],
      [21.5, 33.5, 169.3],
    ]),
  };
}

/** The title with the filters and the empty places for everything below them. */
function pageMarks(): Marks {
  const { x, step, y, width, height, ends } = SELECTS;
  const filters = ends.flatMap((_, index) => [
    plate(x + index * step, y, width, height, 5),
    chevron(x + index * step + 61.3, 13.6),
  ]);
  const cards = CARDS.labels.map((_, index) =>
    plate(CARDS.x + index * CARDS.step, CARDS.y, CARDS.width, CARDS.height, 6.7),
  );
  const panels = [0, 1].map((index) =>
    plate(PANEL.x + index * PANEL.step, PANEL.y, PANEL.width, PANEL.height, PANEL.radius),
  );
  return {
    title: textLines([[76.5, 117.9, 14.4]]),
    frame: [...filters, ...cards, ...panels],
    text: textLines(ends.map((end, index) => [x + index * step + 6.5, end, 14.6])),
  };
}

function cardMarks(): Marks {
  const { x, step, labels, values, changes, before } = CARDS;
  const row = (ends: readonly number[], left: number, line: number) =>
    ends.map((end, index): TextLine => [x + index * step + left, end, line]);
  return {
    frame: labels.map((_, index) => plate(x + index * step + 6.4, 32.4, 5.8, 5.8, 1.4)),
    title: textLines(row(values, 7, 48.4)),
    text: textLines([...row(labels, 15.2, 35.3), ...row(changes, 13, 60.3), ...row(before, 6, 67.9)]),
  };
}

function panelMarks(): Marks {
  const left = (panel: number) => PANEL.x + panel * PANEL.step;
  const lines = times(TABLE.days + 1, (index) => TABLE.y + TABLE.head + TABLE.row * index);
  const cells = [CELLS.head, ...times(TABLE.days, () => CELLS.day), CELLS.total].flatMap((row, index) =>
    row.map(([from, to]): TextLine => [
      from,
      to,
      TABLE.y + (index === 0 ? TABLE.head / 2 : TABLE.head + TABLE.row * (index - 0.5)),
    ]),
  );
  const dates = DATE_WIDTHS.map((width, index): TextLine => {
    const middle = MONEY.left + DAYS.width / 2 + index * DAYS.step * 3;
    return [middle - width / 2, middle + width / 2, 158.4];
  });
  const switches = [0, 1].flatMap((panel) => {
    const [x, y] = [left(panel) + SWITCH.x, PANEL.y + SWITCH.y];
    // The first panel still shows its table, the second one its chart.
    const chosen = x + SWITCH.border + (panel === 0 ? SWITCH.half : 0);
    return [
      plate(x, y, SWITCH.width, SWITCH.height, 4),
      plate(chosen, y + SWITCH.border, SWITCH.half, SWITCH.height - SWITCH.border * 2, 3),
    ];
  });
  return {
    title: textLines([
      [83.5, 113, 93],
      [235.5, 258, 93],
    ]),
    frame: [
      ...switches,
      plate(TABLE.x, TABLE.y, TABLE.width, TABLE.height, 6),
      ...lines.map((y) => `M${TABLE.x} ${y}h${TABLE.width}`),
    ],
    text: textLines([...cells, ...dates, ...GRID.map((y): TextLine => [237, 242.5, y - 0.4])]),
    fine: [...GRID.map((y) => `M246 ${y}h120`), ...columns(REVENUE, MONEY)],
  };
}

const CONTENT = { x: SIDEBAR + 5, width: SCREEN.width - SIDEBAR - 10 } as const;
const sweeps: readonly Sweep[] = [
  {
    area: { ...CONTENT, y: 25, height: 52 },
    toward: "right",
    seconds: 0.7,
    tip: 75,
    lean: [120, 120],
    marks: cardMarks(),
  },
  {
    area: { ...CONTENT, y: 78, height: 95 },
    toward: "left",
    seconds: 0.7,
    tip: 171,
    lean: [165, 165],
    marks: panelMarks(),
  },
];

/** A report with the menu and all its numbers: a table turns into a chart. */
export const wideDashboard: Work = {
  images: [SITE, PAGE.pressed, PAGE.axes],
  printed: joined(sidebarMarks(), pageMarks()),
  sweeps,
  site: (context: SceneContext, act: number) => [
    context.picture(SITE, { x: 0, y: 0, width: SCREEN.width, height: SCREEN.height }),
    ...turnTableIntoChart(context, act, PAGE),
    drawCursor(context, act, { x: 214, y: SCREEN.height + 4 }, CHART_BUTTON),
  ],
};
