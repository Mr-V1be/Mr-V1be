import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { box, circle, group, rect, stroke } from "../../kit/shapes.js";
import type { Rect } from "../../layout.js";
import { CORNER, SCREEN, STATUS_BAR } from "./device.js";
import { WORDS, line } from "./lettering.js";
import { MASTER, SALON } from "./palette.js";

/** The Mini App of the salon: a page to choose a time and a page that confirms it. */
export const COLORS = {
  ink: "#22242A",
  muted: "#5D6370",
  pale: "#A9AEB8",
  page: "#F2F3F6",
  paper: PALETTE.white,
  line: "#DDE0E6",
} as const;
const MARGIN = 5;
const INNER = SCREEN.width - MARGIN * 2;
const HEADER = { top: STATUS_BAR.android, height: 13 } as const;
const TOP = HEADER.top + HEADER.height;

const TITLE = { role: "display", size: 12 } as const;
const HEADLINE = { role: "display", size: 17.5, letterSpacing: -0.02 } as const;

const FOOTER = { top: 165, button: { x: MARGIN, y: 171, width: INNER, height: 21 } } as const;
const DAYS = { x: MARGIN, y: TOP + 21, width: INNER, height: 42, chosen: 25, shown: [24, 25, 26, 27] } as const;
const SLOT = { width: 40, height: 19, gap: 4, top: DAYS.y + DAYS.height + 5.5, radius: 6 } as const;
const SLOTS = [
  { label: "9 AM", free: false },
  { label: "10 AM", free: true },
  { label: "11 AM", free: true },
  { label: "12 PM", free: true },
  { label: "2 PM", free: true },
  { label: "3 PM", free: false },
] as const;
const CHOSEN = 1;

const slotBox = (index: number): Rect => ({
  x: MARGIN + (index % 2) * (SLOT.width + SLOT.gap),
  y: SLOT.top + Math.floor(index / 2) * (SLOT.height + SLOT.gap),
  width: SLOT.width,
  height: SLOT.height,
});

export const centre = ({ x, y, width, height }: Rect) => ({ x: x + width / 2, y: y + height / 2 });
/** What gets touched in the story. */
export const TARGETS = { slot: slotBox(CHOSEN), next: FOOTER.button } as const;

/** The bar on top stays in place while the pages under it change. */
export function appHeader(): string[] {
  const middle = HEADER.top + HEADER.height / 2 - 0.5;
  return [
    rect(0, 0, SCREEN.width, TOP, COLORS.paper, CORNER.android),
    rect(0, TOP - 0.8, SCREEN.width, 0.8, COLORS.line),
    stroke(`M14 ${middle}h-7.4M9.8 ${middle - 3.2}l-3.2 3.2l3.2 3.2`, COLORS.ink, 1.5),
    ...[0, 1, 2].map((index) => circle(SCREEN.width - 6.4 - index * 3.6, middle, 1.1, COLORS.ink)),
  ];
}

function footer(button: string): string[] {
  return [
    rect(0, FOOTER.top, SCREEN.width, SCREEN.height - FOOTER.top, COLORS.paper),
    rect(0, FOOTER.top, SCREEN.width, 0.8, COLORS.line),
    button,
  ];
}

function mainButton(context: SceneContext, label: string, fill: string): string {
  const { x, y } = centre(FOOTER.button);
  return group([box(FOOTER.button, fill, 7), line(context, label, x, y, SALON.onOrange, WORDS, "middle")]);
}

function days(context: SceneContext): string[] {
  const cell = DAYS.width / DAYS.shown.length;
  const pill = { width: 19, height: 18 } as const;
  const middle = DAYS.y + 29.5;
  return [
    box(DAYS, COLORS.paper, 8),
    line(context, "Wed, Nov 25", SCREEN.width / 2, DAYS.y + 10.5, COLORS.ink, WORDS, "middle"),
    ...DAYS.shown.flatMap((day, index) => {
      const x = DAYS.x + (index + 0.5) * cell;
      const chosen = day === DAYS.chosen;
      return [
        ...(chosen
          ? [rect(x - pill.width / 2, middle - pill.height / 2, pill.width, pill.height, COLORS.ink, SLOT.radius)]
          : []),
        line(context, String(day), x, middle, chosen ? COLORS.paper : COLORS.muted, WORDS, "middle"),
      ];
    }),
  ];
}

export interface TimePageMotion {
  /** The free time is pressed and turns orange; the button is pale until then. */
  readonly slotPress: string;
  readonly chosen: string;
  readonly veil: string;
  readonly nextPress: string;
}

export function timePage(context: SceneContext, motion: TimePageMotion): string[] {
  const slots = SLOTS.map(({ label, free }, index) => {
    const area = slotBox(index);
    const { x, y } = centre(area);
    const plain = [
      ...(free ? [box(area, COLORS.paper, SLOT.radius, { stroke: COLORS.line, "stroke-width": 0.8 })] : []),
      line(context, label, x, y, free ? COLORS.ink : COLORS.pale, WORDS, "middle"),
    ];
    if (index !== CHOSEN) return group(plain);
    const picked = group(
      [box(area, SALON.orange, SLOT.radius), line(context, label, x, y, SALON.onOrange, WORDS, "middle")],
      { class: motion.chosen },
    );
    return group([...plain, picked], { class: motion.slotPress });
  });
  return [
    rect(0, TOP, SCREEN.width, SCREEN.height - TOP, COLORS.page),
    line(context, "Choose a time", SCREEN.width / 2, TOP + 11, COLORS.ink, TITLE, "middle"),
    ...days(context),
    ...slots,
    ...footer(
      group(
        [
          mainButton(context, "Continue", SALON.orange),
          box(FOOTER.button, COLORS.paper, 7, { opacity: 0, class: motion.veil }),
        ],
        { class: motion.nextPress },
      ),
    ),
  ];
}

export function bookedPage(context: SceneContext): string[] {
  const middle = SCREEN.width / 2;
  const mark = { width: 34, height: 28, y: TOP + 9 } as const;
  const top = mark.y + mark.height / 2;
  const card = { x: MARGIN, y: 137.5, width: INNER, height: 22 } as const;
  const face = { x: card.x + 12, y: card.y + card.height / 2 };
  return [
    rect(0, TOP, SCREEN.width, SCREEN.height - TOP, COLORS.page),
    stroke(
      [-1, 1]
        .flatMap((side) => [
          `M${middle + side * 23} ${top}h${side * 6}`,
          `M${middle + side * 21.5} ${top - 11}l${side * 5} -2.6`,
          `M${middle + side * 21.5} ${top + 11}l${side * 5} 2.6`,
        ])
        .join(""),
      COLORS.ink,
      1.8,
    ),
    rect(middle - mark.width / 2, mark.y, mark.width, mark.height, SALON.orange, 9),
    stroke(`M${middle - 7} ${top + 0.6}l4.8 4.8l9.4 -10.4`, SALON.onOrange, 3.6),
    line(context, "You're", middle, 77, COLORS.ink, HEADLINE, "middle"),
    line(context, "booked!", middle, 95, COLORS.ink, HEADLINE, "middle"),
    line(context, "See you on", middle, 112.5, COLORS.muted, WORDS, "middle"),
    line(context, "November 25", middle, 126, COLORS.muted, WORDS, "middle"),
    box(card, COLORS.paper, 8),
    circle(face.x, face.y, 7.5, SALON.peach),
    line(context, MASTER, face.x, face.y, SALON.onOrange, { role: "display", size: 7.5 }, "middle"),
    line(context, "10:00 AM", card.x + 24.5, face.y, COLORS.ink),
    ...footer(mainButton(context, "Done", SALON.orange)),
  ];
}
