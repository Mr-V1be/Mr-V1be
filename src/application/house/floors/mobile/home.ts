import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, group, path, rect, stroke } from "../../kit/shapes.js";
import { SCREEN } from "./device.js";
import { line } from "./lettering.js";

const COLORS = { sky: "#F7E6D0", far: "#EFCDA9", near: "#E3AE80", ink: "#4A2C18", icon: PALETTE.cream } as const;
const CLOCK = { role: "display", size: 31, letterSpacing: -0.02 } as const;
const DATE = { role: "heading", size: 13 } as const;
const ICON = { radius: 8, line: 1.6 } as const;
const COLUMNS = 4;
const SIDE = 8;
const ROWS = [146, 170] as const;

const glyph = (d: string) => stroke(d, COLORS.ink, ICON.line);
const dot = (x: number, y: number, r: number) => circle(x, y, r, COLORS.ink);

/** Signs of everyday apps around the centre of an icon, row by row. */
const GLYPHS: readonly string[] = [
  glyph("M-4 -3.2h8v5.6h-4.6l-2 1.9v-1.9h-1.4z"),
  glyph("M-4.2 -3h8.4v6.2h-8.4zM-4 -2.6l4 3.2l4 -3.2"),
  glyph("M-4.2 -2.4h2l.9 -1.4h2.6l.9 1.4h2v5.8h-8.4z") + dot(0, 0.5, 1.5),
  glyph("M-3.8 -2.8h7.6v6.6h-7.6zM-3.8 -.4h7.6M-1.8 -4.4v1.4M1.8 -4.4v1.4"),
  glyph("M0 4.4c-2.4 -2.8 -3.4 -4 -3.4 -5.4a3.4 3.4 0 0 1 6.8 0c0 1.4 -1 2.6 -3.4 5.4z") + dot(0, -1, 1.1),
  glyph("M-4.2 -3.4h8.4v6.8h-8.4zM-4 2.8l2.6 -2.8l1.9 1.9l1.3 -1.3l2.2 2.2") + dot(1.7, -1.3, 0.8),
  glyph("M-1.8 2.8v-6l5 -1v6") + dot(-2.9, 2.9, 1.4) + dot(2.1, 1.9, 1.4),
  glyph("M0 -4.4a4.4 4.4 0 1 0 .01 0M0 -2.2v2.4l1.8 1.1"),
];

/** The second phone at rest: nothing but a clock and everyday apps, so it does not run ahead of the story. */
export function homeScreen(context: SceneContext): string[] {
  const step = (SCREEN.width - SIDE * 2 - ICON.radius * 2) / (COLUMNS - 1);
  const icons = GLYPHS.map((sign, index) => {
    const x = SIDE + ICON.radius + (index % COLUMNS) * step;
    const y = ROWS[Math.floor(index / COLUMNS)] ?? 0;
    return group([circle(0, 0, ICON.radius, COLORS.icon), sign], { transform: `translate(${x} ${y})` });
  });
  const { width, height } = SCREEN;
  return [
    rect(0, 0, width, height, COLORS.sky),
    path(`M0 104C22 84 44 86 62 100S86 116 ${width} 108V${height}H0z`, COLORS.far),
    path(`M0 134C20 126 34 128 52 120S80 108 ${width} 122V${height}H0z`, COLORS.near),
    line(context, "9:30", width / 2, 46, COLORS.ink, CLOCK, "middle"),
    line(context, "Mon 23", width / 2, 69, COLORS.ink, DATE, "middle"),
    ...icons,
  ];
}
