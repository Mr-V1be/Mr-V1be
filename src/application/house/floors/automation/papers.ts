import { check } from "../../kit/marks.js";
import { corner, rounded } from "../../kit/outlines.js";
import { FLAT_ENDS, circle, group, path, rect, stroke } from "../../kit/shapes.js";
import { COLOR } from "./plan.js";

/** A thing that rides on the belt. It is drawn around x = 0 and stands on y = 0. */
export interface Paper {
  readonly width: number;
  readonly height: number;
  readonly parts: readonly string[];
}

const LINE = { height: 3, radius: 1.5 } as const;
/** Corners of every sheet. */
const CORNER = 3;

const bars = (x: number, y: number, widths: readonly number[], gap: number, color: string): readonly string[] =>
  widths.map((width, index) => rect(x, y + index * gap, width, LINE.height, color, LINE.radius));

function letter(): Paper {
  const [width, height] = [46, 34];
  const [left, top] = [-width / 2, -height];
  return {
    width,
    height,
    parts: [
      rect(left, top, width, height, COLOR.paper, CORNER),
      path(`M${left + 1} -1L-4 -17h8L${-left - 1} -1q-1 1 -2 1H${left + 3}q-1 0 -2 -1z`, COLOR.paperDim),
      path(
        `M${left} ${top + CORNER}${corner(CORNER, 1, -1)}` +
          `H${-left - CORNER}${corner(CORNER, 1, 1)}L3 -14.5q-3 2.4 -6 0z`,
        COLOR.paperShade,
      ),
      circle(0, -15.5, 5, COLOR.red),
    ],
  };
}

function table(): Paper {
  const [width, height, header] = [42, 42, 10];
  const [left, top] = [-width / 2, -height];
  const columns = [left + 13, left + 27.5].map((x) => `M${x} ${top + header}V0`);
  const rows = [1, 2, 3].map((index) => `M${left} ${top + header + index * 8}H${-left}`);
  return {
    width,
    height,
    parts: [
      rect(left, top, width, height, COLOR.paper, CORNER),
      path(rounded({ x: left, y: top, width, height: header }, [CORNER, CORNER, 0, 0]), COLOR.green),
      stroke([...columns, ...rows].join(""), COLOR.paperShade, 1.6, FLAT_ENDS),
      ...[0, 1, 2, 3].map((row) => rect(left + 3.6, top + header + 2.7 + row * 8, 6, 2.6, COLOR.paperLine, 1.3)),
      rect(left + 30.6, top + header + 2.7 + 8, 8, 2.6, COLOR.copper, 1.3),
      rect(left + 16.6, top + header + 2.7 + 16, 7.4, 2.6, COLOR.copper, 1.3),
    ],
  };
}

/** Bars of the code on a scan: offset and thickness. */
const BARCODE = [
  [0, 2.3],
  [3, 1.3],
  [5, 1.3],
  [8.6, 3.2],
  [13.6, 1.3],
  [17.2, 3.2],
  [22, 1.3],
  [24.6, 2.6],
] as const;

function scan(): Paper {
  const [width, height] = [40, 50];
  const [left, top] = [-width / 2, -height];
  const code = BARCODE.map(([x, thickness]) => `M${left + 6.4 + x} -16h${thickness}v9h${-thickness}z`);
  return {
    width,
    height,
    parts: [
      path(
        `M${left} ${top + CORNER}${corner(CORNER, 1, -1)}H${-left - 11}l11 11` +
          `V${-CORNER}${corner(CORNER, -1, 1)}H${left + CORNER}${corner(CORNER, -1, -1)}z`,
        COLOR.paperDim,
      ),
      path(`M${-left - 11} ${top}l11 11h-8${corner(CORNER, -1, -1)}z`, COLOR.paperLine),
      ...bars(left + 7, top + 8, [15, 20], 6, COLOR.paperLine),
      circle(9, -26, 5.6, "none", { stroke: COLOR.blue, "stroke-width": 2 }),
      ...bars(left + 7, top + 21, [12], 6, COLOR.paperLine),
      path(code.join(""), COLOR.ink),
    ],
  };
}

function chat(): Paper {
  const [width, height, tail] = [46, 38, 6];
  const [left, right, top, r] = [-width / 2 + tail, width / 2, -height, 8];
  return {
    width,
    height,
    parts: [
      path(
        `M${left} ${top + r}${corner(r, 1, -1)}H${right - r}${corner(r, 1, 1)}` +
          `V${-r}${corner(r, -1, 1)}H${left - tail + 1.4}a1.4 1.4 0 0 1 -1 -2.4q4.6 -3.6 5.6 -9.6z`,
        COLOR.blue,
      ),
      ...bars(left + 8, top + 9, [24, 17], 7, COLOR.paper),
      ...[0, 1, 2].map((index) => circle(left + 10.4 + index * 7.4, -9.6, 2.4, COLOR.screen)),
    ],
  };
}

/** What comes in, in the order of arrival. Each kind has its own silhouette, so it is recognised even on a phone. */
export const INCOMING: readonly Paper[] = [letter(), table(), chat(), scan()];

const EDGE = 1.6;
const SEAL = { radius: 8.5, inset: 13 } as const;

/** Whatever came in, the same tidy document comes out. */
export const FINISHED: Paper = (() => {
  const [width, height] = [40, 50];
  const [left, top] = [-width / 2, -height];
  const seal = { x: -left - SEAL.inset, y: top + SEAL.inset };
  return {
    width,
    height,
    parts: [
      // The darker edge parts a document from the one it slides over.
      rect(left, top, width, height, COLOR.paperShade, CORNER),
      rect(left, top, width - EDGE, height, COLOR.paper, CORNER),
      rect(left + 6, top + 7, 11, 4, COLOR.body, 2),
      rect(left + 6, top + 14.5, 8, LINE.height, COLOR.paperLine, LINE.radius),
      ...bars(left + 6, top + 26, [28, 28, 18], 7, COLOR.paperLine),
      circle(seal.x, seal.y, SEAL.radius, COLOR.green),
      check(seal.x, seal.y, 3.6, COLOR.greenInk, 2.6),
    ],
  };
})();

export const place = (paper: Paper, x: number, y: number): string =>
  group(paper.parts, { transform: `translate(${x} ${y})` });
