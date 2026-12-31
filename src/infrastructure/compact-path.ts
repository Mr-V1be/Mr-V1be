import type opentype from "opentype.js";

/**
 * Coordinates are whole hundredths of a unit: steps between rounded points add up without drifting away from the curve.
 */
const UNITS = 100;

type Position = readonly [x: number, y: number];

interface Segment {
  readonly letter: string;
  readonly steps: readonly number[];
}

interface Contour {
  readonly start: Position;
  readonly segments: Segment[];
  end: Position;
}

const snap = (x: number, y: number): Position => [Math.round(x * UNITS), Math.round(y * UNITS)];

/**
 * Letters are most of the weight of a picture, so their outlines are written in the shortest form: relative, without
 * repeated letters.
 */
export function compactPath(commands: readonly opentype.PathCommand[]): string {
  const contours: Contour[] = [];
  for (const command of commands) {
    if (command.type === "Z") continue;
    const end = snap(command.x, command.y);
    if (command.type === "M") {
      contours.push({ start: end, segments: [], end });
      continue;
    }
    const contour = contours.at(-1);
    if (contour === undefined) throw new Error("An outline has to start with a move");
    const steps = [...handles(command), end].flatMap(([x, y]) => [x - contour.end[0], y - contour.end[1]]);
    if (steps.some((step) => step !== 0)) contour.segments.push(segment(command.type, steps));
    contour.end = end;
  }
  return contours
    .filter(({ segments }) => segments.length > 0)
    .map(contourData)
    .join("");
}

function handles(command: Exclude<opentype.PathCommand, { type: "M" | "Z" }>): readonly Position[] {
  switch (command.type) {
    case "L":
      return [];
    case "Q":
      return [snap(command.x1, command.y1)];
    case "C":
      return [snap(command.x1, command.y1), snap(command.x2, command.y2)];
  }
}

function segment(type: "L" | "Q" | "C", steps: readonly number[]): Segment {
  const [x = 0, y = 0] = steps;
  if (type === "L" && y === 0) return { letter: "h", steps: [x] };
  if (type === "L" && x === 0) return { letter: "v", steps: [y] };
  return { letter: type.toLowerCase(), steps };
}

const isLine = ({ letter }: Segment) => letter === "l" || letter === "h" || letter === "v";

/**
 * Fonts leave contours open. Closed ones get a proper joint at the start, so a stroke around a letter does not cut its
 * corner.
 */
function contourData({ start, segments, end }: Contour): string {
  const last = segments.at(-1);
  const returns = last !== undefined && isLine(last) && end[0] === start[0] && end[1] === start[1];
  const drawn = returns ? segments.slice(0, -1) : segments;
  const tokens = drawn.flatMap(({ letter, steps }, index): readonly (string | number)[] =>
    letter === drawn[index - 1]?.letter ? steps : [letter, ...steps],
  );
  return join(["M", ...start, ...tokens, "z"]);
}

/** A minus or a second decimal point already parts two numbers, so most spaces are not needed. */
function join(tokens: readonly (string | number)[]): string {
  let data = "";
  let previous: string | undefined;
  for (const token of tokens) {
    if (typeof token === "string") {
      data += token;
      previous = undefined;
      continue;
    }
    const text = String(token / UNITS).replace(/^(-?)0\./, "$1.");
    const parted = previous === undefined || text.startsWith("-") || (text.startsWith(".") && previous.includes("."));
    data += parted ? text : ` ${text}`;
    previous = text;
  }
  return data;
}
