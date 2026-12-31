import { ring, square } from "../../kit/outlines.js";
import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { box, group, path, rect, stroke } from "../../kit/shapes.js";
import { shift } from "../../kit/states.js";
import type { Key, Span } from "../../kit/timeline.js";
import type { Extent } from "../../layout.js";
import { SCREEN, STORY, storyOf } from "./story.js";
import { drawWindow } from "./window.js";

const PAPER = { fill: "#FBF4E2", grid: "#EDE2C8", step: 16 } as const;
const LEAD = { line: "#3D3A55", width: 1.6, guide: "#B4CDEC", guideWidth: 1.4 } as const;

const line = (d: string): string => stroke(d, LEAD.line, LEAD.width);
const guide = (d: string): string => stroke(d, LEAD.guide, LEAD.guideWidth);

/**
 * The plan is on the sheet from the start, so the paper is never empty: axes and places of everything that will be
 * drawn.
 */
const PLAN = [
  "M50.8 34V118M8 100H168M22 100a28.6 24 0 0 1 57.2 0M98.4 7.6H169.6V19.4H98.4ZM143 28V72M127 32H159V70H127Z",
  ring(57, 57, 27, 20),
  ...[101, 128, 153].map((x) => ring(x, 100, 11)),
  ring(118.5, 47.5, 6),
  ring(166.5, 52.5, 6),
].join("");

function drawPaper(): string[] {
  const { width, height } = SCREEN;
  const columns = Array.from(
    { length: Math.floor(width / PAPER.step) },
    (_, n) => `M${(n + 0.5) * PAPER.step} 0V${height}`,
  );
  const rows = Array.from(
    { length: Math.floor(height / PAPER.step) },
    (_, n) => `M0 ${(n + 0.5) * PAPER.step}H${width}`,
  );
  return [box(SCREEN, PAPER.fill), stroke([...columns, ...rows].join(""), PAPER.grid, 1), guide(PLAN)];
}

/** Every drawing repeats the finished frame of the game line by line, so the sketch grows into it without a jump. */
const GROUND = [
  line("M8 98C11 97 13 98 15.6 97.4"),
  line("M8 114.6C30 113 60 116 92 114.4C120 113 146 115.4 168 113.8"),
];

const BODY = [
  line("M23 97C22 86 34 76.6 50 76.6C66 76.6 78.6 86 78.6 97"),
  line("M29.4 84C33 86.6 36 83 40 85.4C44 87.4 47 83 51 84.8C55 86.6 59 86.6 62.4 84.6C66 82.8 69 85.4 71.8 83.4"),
  line(
    "M16.4 98C14 101 15.6 104.4 20 105C21 109 26.6 111 31.4 110C35 113.4 44 114.4 48 112.4" +
      "C54 113.6 61 112.4 65 110.2C71 111.2 75.4 109.4 76.4 106.8C82.6 106.8 84.6 102 83 98.4" +
      "C80 96.4 78 98 76 100.4C64 105 34 104.4 24 100.4C22 97 19 96.4 16.4 98",
  ),
  path("M37.4 92a2.6 3.6 0 1 0 5.2 0a2.6 3.6 0 1 0-5.2 0M59.4 92a2.6 3.6 0 1 0 5.2 0a2.6 3.6 0 1 0-5.2 0", LEAD.line),
  line("M49.4 98.6a1.7 2.1 0 1 0 3.4 0a1.7 2.1 0 1 0-3.4 0"),
];

const LEAVES = [
  line("M47.6 71C41.6 60 43.4 48 50.8 39.8C58 48 58.6 60 54.6 71M51 69V48"),
  line("M46 70.6C36.6 66 33.4 55 37.4 46.4C41 48.6 43.4 51.4 44.6 54.6M46 67L40.4 54"),
  line("M46.4 73.6C40 75.4 37.6 69 33 63C37 61.8 39.6 62 42 63.4M45.4 71L38.6 66"),
  line("M56 70C57.6 58 66 50.6 76.4 53.6C75.4 62 67 68 58.6 71.4M58.4 68.4L69 58"),
  line("M58.6 74C64 78.6 74 78.6 82 71.6C76.6 66.4 70 65.6 64.4 68.4M61 73L74 71.8"),
];

const CREW = [
  line("M46.6 70.6H58.6V75.8H46.6ZM46.8 73.2H58.4"),
  line("M58.6 75.4C68 80 79 90 89.4 96.4M58 78.6C67 82.6 78 92 88 98.6"),
  line(
    "M89 97.4C91 95.6 92.4 93.4 95.6 93C98.6 92.4 101 93 102.4 95L104.8 98.4H112" +
      "C114 98 115 95.4 117 95.2C118.4 97 116.6 99 115.6 101C114.4 103.6 112 105.6 111 108.8" +
      "H107C106.4 107 107.6 106 107.4 104.4H102.6C101 106 101.4 107.4 100.4 108.8H97" +
      "C96.4 106.6 98.4 105 98.6 103.4H89Z",
  ),
  line("M100.2 94C98.4 97 99.4 101 102 101C104.4 100.4 104.4 97 103 95.4"),
  line(
    "M119.4 95L121.4 91.4L123.2 94H125.2L127 91.4L128.2 95C129.2 96.4 128.8 97.4 129.6 98.6" +
      "H136C138 97.6 136.8 95 135 93.4C134 91.4 135.6 90 137 90.4C139.6 91.4 140.2 95 139.8 98" +
      "C139.4 101.6 137 103.6 135 105.6L133 109H129.4C129.4 107.4 130.6 106.4 130 105.2" +
      "C128 106 126.6 107.4 126 109H120.4C120 107.4 122 106 122 103.8L118.6 102.6" +
      "C117.6 100 118.4 97 119.4 95",
  ),
  line(
    "M146.8 95.4a2.9 2.9 0 1 1 3.8-3.4M150.4 91.6a3 3 0 1 1 3.6 4.4M145 97.6" +
      "C146.6 95.6 149 95 151 95.4C153.6 95.6 155 97 154.4 99.6H147" +
      "C145.6 99.4 145 98.6 145 97.6M147 99.8C144.6 100 143 100.4 142.6 102H147V107" +
      "C146.6 108 147.4 108.6 148.4 108.6H154.6C156 106 155.6 102 154.2 99.8M155.6 107.4" +
      "C157.6 108.6 159 106.6 160.6 105.4",
  ),
  line("M112.8 100.2H118.2M140 99.4H143.4M155.4 99.6H164.4L167 103"),
  path(
    "M94 97.8a1 1.2 0 1 0 2 0a1 1.2 0 1 0-2 0M120.6 97.6a.9 1.2 0 1 0 1.8 0" +
      "a.9 1.2 0 1 0-1.8 0M124.8 97.6a.9 1.2 0 1 0 1.8 0a.9 1.2 0 1 0-1.8 0M148 97.4" +
      "a.8 1 0 1 0 1.6 0a.8 1 0 1 0-1.6 0",
    LEAD.line,
  ),
];

const sunflower = (x: number, y: number, foot: number): string =>
  line(
    `M${x - 5} ${y}a5 5 0 1 0 10 0a5 5 0 1 0-10 0M${x - 2} ${y}a2 2 0 1 0 4 0a2 2 0 1 0-4 0` +
      `M${x} ${y + 5}V${foot}M${x} ${foot - 4}` +
      `C${x - 3} ${foot - 4} ${x - 5} ${foot - 6} ${x - 5} ${foot - 8}M${x} ${foot - 7}` +
      `C${x + 3} ${foot - 7} ${x + 5} ${foot - 9} ${x + 5} ${foot - 11}`,
  );

const BAR = [
  line(
    "M99.6 7.6H168.4Q169.6 7.6 169.6 9V18Q169.6 19.4 168.4 19.4H99.6Q98.4 19.4 98.4 18V9" +
      "Q98.4 7.6 99.6 7.6M111.4 10.4H166.6V16.6H111.4Z",
  ),
  line("M101 13.5a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0-7.2 0"),
];

const YARD = [
  line(
    "M143 32.6L158 41.4H128ZM132 41.8V55M154 41.8V55M132 48H154M128.4 55.4H157.6V58H128.4Z" +
      "M130.4 58.4V69.4H153.6V58.4M130.4 63.8H153.6",
  ),
  line("M143 48.4V51M139.6 51.4H146.4L145.6 55H140.4Z"),
  sunflower(118.5, 47.5, 67.4),
  sunflower(166.5, 52.5, 69.4),
];

interface Stroke extends Extent {
  readonly span: Span;
  /** Heights of the pencil on its way, at equal distances. */
  readonly heights: readonly number[];
  readonly lines: readonly string[];
}

const { strokes } = STORY;
const STROKES: readonly Stroke[] = [
  { span: strokes.ground, from: 6, to: 170, heights: [98, 113, 111, 113, 112], lines: GROUND },
  { span: strokes.body, from: 12, to: 86, heights: [100, 88, 106, 80, 112, 76, 100, 82, 110, 90, 100], lines: BODY },
  { span: strokes.leaves, from: 31, to: 84, heights: [62, 50, 70, 40, 60, 44, 72, 54, 70], lines: LEAVES },
  { span: strokes.crew, from: 44, to: 169, heights: [72, 84, 96, 108, 94, 108, 92, 108, 100], lines: CREW },
  { span: strokes.bar, from: 96, to: 171, heights: [14, 19, 8, 19, 8, 16], lines: BAR },
  { span: strokes.yard, from: 112, to: 173, heights: [48, 66, 40, 34, 68, 42, 54, 66, 56], lines: YARD },
];

/** The point of the pencil is at 0, 0. */
function drawPencil(): string {
  const { top, half } = { top: -32, half: 3.5 };
  return group(
    [
      path(`M0 0L${-half} -8H${half}Z`, "#F1D3A4"),
      path("M0 0L-1.4 -3.2H1.4Z", LEAD.line),
      rect(-half, top + 5, half * 2, -8 - top - 5, PALETTE.orange),
      rect(half - 2.4, top + 5, 2.4, -8 - top - 5, "#DE6F26"),
      rect(-half, top + 2.6, half * 2, 3, PALETTE.metal),
      path(
        `M${-half} ${top + 2.6}V${top + 1}Q${-half} ${top - 1.4} 0 ${top - 1.4}` +
          `Q${half} ${top - 1.4} ${half} ${top + 1}V${top + 2.6}Z`,
        PALETTE.red,
      ),
    ],
    { transform: "rotate(24)" },
  );
}

const AWAY = { x: 214, y: 20 } as const;

/**
 * The pencil comes with the sheet, leads the edge of the window that opens its lines and flies away after the last one.
 */
function pencilKeys(): readonly Key[] {
  const drawn = STROKES.flatMap(({ span, from, to, heights }) =>
    heights.map((y, n): Key => {
      const share = n / (heights.length - 1);
      const second = span.from + (span.to - span.from) * share;
      const css = shift(from + (to - from) * share, y);
      return n === heights.length - 1 ? [second, css, "ease-in-out"] : [second, css];
    }),
  );
  return [...drawn, [strokes.yard.to + 0.45, shift(AWAY.x, AWAY.y)]];
}

/** The first idea: the frame of the future game grows on a sheet of paper under a pencil. */
export function drawSketch(context: SceneContext): string {
  const { height } = SCREEN;
  const opened = STROKES.map(({ span, from, to, lines }) => {
    const width = to - from;
    return drawWindow(
      context,
      square({ x: from, y: 0, width, height }),
      [{ at: span.from, x: -width }, { at: span.to }],
      lines,
    );
  });
  const pencil = group([drawPencil()], { class: storyOf(context).play(pencilKeys()) });
  return group([...drawPaper(), ...opened, pencil]);
}
