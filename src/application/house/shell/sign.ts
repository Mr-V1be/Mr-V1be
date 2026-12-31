import { el } from "../../svg-markup.js";
import { assertWidth } from "../kit/fit.js";
import type { ImageCanvas } from "../kit/image-canvas.js";
import { reuse } from "../kit/reuse.js";
import { group, rect } from "../kit/shapes.js";
import { HIDDEN, SHOWN, fade } from "../kit/states.js";
import { Timeline } from "../kit/timeline.js";
import type { Extent } from "../layout.js";
import { letterShape } from "./letters.js";

const LETTER_SPACING = 0.012;
/** Lines of a two-line headline, in the size of the letters: the beam of the upper line fits between them. */
const LEADING = 1.08;
/** The letters are flat; only their lower side shows how thick they are. Its layers are close enough to look whole. */
const SIDE = { depth: 3, layers: 4 } as const;
/** The face is a hair wider than its side, otherwise the side shines through along the smooth edges of the letters. */
const FACE_EDGE = 0.6;
/** The beam the letters stand on. It is interrupted around the tail of a letter. */
const BEAM = { height: 6, side: 2, gap: 5 } as const;
const POST = { width: 4, step: 80, foot: { width: 12, height: 3 }, search: 1 } as const;
/** One letter blinks and then goes out for a second once in a loop, like a lamp in a real sign. */
const FAINT = {
  letter: "v",
  seconds: 18,
  blink: { from: 9.9, dim: 10.08, to: 10.35, opacity: 0.5 },
  goesOut: { from: 11.34, to: 11.52 },
  comesBack: { from: 12.42, to: 12.78 },
} as const;

export interface SignPlace {
  /** Axes of the outer posts. */
  readonly from: number;
  readonly to: number;
  /** The beam reaches a little past the posts; the letters are centred on it. */
  readonly beam: Extent;
  /** Baseline of the last line. */
  readonly baseline: number;
  /** Top of the cornice the posts stand on. */
  readonly deck: number;
}

/** A line of the headline in its place. */
interface Line {
  readonly text: string;
  readonly start: number;
  readonly baseline: number;
}

/** Letters standing on steel beams, a beam for every line; the outer posts hold all of them. */
export function drawSign(canvas: ImageCanvas, texts: readonly string[], place: SignPlace): string[] {
  const leading = canvas.geometry.roof.sign * LEADING;
  const { from, to } = place.beam;
  const lines = texts.map((text, index): Line => {
    const letters = drawnExtent(canvas, text);
    assertWidth(canvas, text, letters.to - letters.from, to - from);
    return {
      text,
      start: (from + to - letters.from - letters.to) / 2,
      baseline: place.baseline - (texts.length - 1 - index) * leading,
    };
  });
  return [...drawFrame(canvas, place, lines), ...lines.flatMap((line) => drawLetters(canvas, line))];
}

const styleOf = (canvas: ImageCanvas) =>
  ({ role: "display", size: canvas.geometry.roof.sign, letterSpacing: LETTER_SPACING }) as const;

/** The drawn letters of a line that starts at 0: they are what has to be centred, not their advance widths. */
function drawnExtent(canvas: ImageCanvas, text: string): Extent {
  const style = styleOf(canvas);
  const first = letterShape(canvas, text, 0, 0, 0, style);
  const last = letterShape(canvas, text, text.length - 1, 0, 0, style);
  return { from: first.x.from, to: last.x.to };
}

function shapeOf(canvas: ImageCanvas, { text, start, baseline }: Line, index: number) {
  return letterShape(canvas, text, index, start, baseline, styleOf(canvas));
}

/** What hangs below the beam of a line. */
function tailsOf(canvas: ImageCanvas, line: Line): Extent[] {
  return [...line.text].flatMap((letter, index) => {
    if (letter === " ") return [];
    const { y, tail } = shapeOf(canvas, line, index);
    return y.to > line.baseline + SIDE.depth + BEAM.height ? [tail] : [];
  });
}

/**
 * Evenly spaced posts: of the counts close to the usual step, the one that keeps the tails closest to the middle of a
 * bay.
 */
function postAxes({ from, to }: SignPlace, tails: readonly Extent[]): number[] {
  const usual = Math.round((to - from) / POST.step);
  const variants = Array.from({ length: POST.search * 2 + 1 }, (_, index) =>
    Math.max(2, usual - POST.search + index),
  ).map((bays) => {
    const axes = Array.from({ length: bays + 1 }, (_, index) => from + ((to - from) * index) / bays);
    return {
      axes,
      clearance:
        (Math.min(...axes.flatMap((x) => tails.map((tail) => Math.max(tail.from - x, x - tail.to)))) * bays) /
        (to - from),
    };
  });
  return variants.reduce((best, variant) => (variant.clearance > best.clearance ? variant : best)).axes;
}

function drawFrame(canvas: ImageCanvas, place: SignPlace, lines: readonly Line[]): string[] {
  const { steel, steelShade } = canvas.tokens;
  const { from, to, deck, baseline } = place;
  const beamOf = (y: number) => y + SIDE.depth;
  const last = lines.at(-1);
  const axes = postAxes(place, last === undefined ? [] : tailsOf(canvas, last));
  const upper = beamOf(lines[0]?.baseline ?? baseline);
  return [
    ...axes.flatMap((x) => {
      const top = x === from || x === to ? upper : beamOf(baseline);
      return [
        rect(x - POST.width / 2, top, POST.width, deck - top, steel),
        rect(x - POST.foot.width / 2, deck - POST.foot.height, POST.foot.width, POST.foot.height, steelShade, 1),
      ];
    }),
    ...lines.flatMap((line) =>
      partsOfBeam(place.beam, tailsOf(canvas, line)).flatMap((part) => [
        rect(part.from, beamOf(line.baseline), part.to - part.from, BEAM.height, steelShade, 1.5),
        rect(part.from, beamOf(line.baseline), part.to - part.from, BEAM.height - BEAM.side, steel, 1.5),
      ]),
    ),
  ];
}

/** The beam without the places where tails go through. */
function partsOfBeam(whole: Extent, tails: readonly Extent[]): Extent[] {
  const starts = [whole.from, ...tails.map((tail) => tail.to + BEAM.gap)];
  const ends = [...tails.map((tail) => tail.from - BEAM.gap), whole.to];
  return starts.map((from, index) => ({ from, to: ends[index] ?? whole.to }));
}

function drawLetters(canvas: ImageCanvas, line: Line): string[] {
  const { sign } = canvas.tokens;
  // A sign that is off by day has nothing to lose.
  const faint = canvas.theme === "light" ? -1 : line.text.indexOf(FAINT.letter);
  const outline = (index: number) => shapeOf(canvas, line, index).d;
  const letters = [...line.text].map((letter, index) => (letter === " " ? "" : outline(index)));
  const copy = reuse(canvas, el("path", { d: letters.join("") }));
  return [
    group(
      Array.from({ length: SIDE.layers }, (_, index) => copy({ y: (SIDE.depth * (index + 1)) / SIDE.layers })),
      { fill: sign.side },
    ),
    group([copy()], { fill: sign.face, stroke: sign.face, "stroke-width": FACE_EDGE }),
    ...(faint < 0
      ? []
      : [
          el("path", {
            d: outline(faint),
            fill: sign.off,
            stroke: sign.off,
            "stroke-width": FACE_EDGE,
            opacity: 0,
            class: faintLoop(canvas),
          }),
        ]),
  ];
}

function faintLoop({ motion }: ImageCanvas): string {
  const { seconds, blink, goesOut, comesBack } = FAINT;
  // What fades in is the dark letter that covers the bright one.
  return new Timeline(motion, { seconds }).change(HIDDEN, [
    { from: blink.from, to: blink.dim, css: fade(blink.opacity) },
    { from: blink.dim, to: blink.to, css: HIDDEN },
    { ...goesOut, css: SHOWN },
    { ...comesBack, css: HIDDEN },
  ]);
}
