import type { Motion } from "./motion.js";
import { HIDDEN, SHOWN } from "./states.js";

/** A second of the story, the CSS that is true at it, and how the way to the next key is covered. */
export type Key = readonly [second: number, css: string, easing?: string];

export interface Span {
  readonly from: number;
  readonly to: number;
}

/** A part turns into `css` during the span; a span without a length is a jump. */
export interface Change extends Span {
  readonly css: string;
}

/** The same told by its start: at this second the part turns into `css`, at once or in so many seconds. */
export function becomes(css: string, from: number, seconds = 0): Change {
  return { from, to: from + seconds, css };
}

interface Story {
  /** Length of the loop. */
  readonly seconds: number;
  /** The second at which the picture opens. */
  readonly opening?: number;
  readonly easing?: string;
}

interface Part {
  /** A part may live by its own clock: its keys are counted from this second, and its loop turns over at it. */
  readonly start?: number;
  readonly easing?: string;
}

/** The smallest step of the scale, in percents: far shorter than a frame. */
const DECIMALS = 3;
const INSTANT = 10 ** -DECIMALS;

/**
 * One loop told in seconds. All parts of a picture play by the same clock, so a cause and its effect never drift apart.
 */
export class Timeline {
  constructor(
    private readonly motion: Motion,
    private readonly story: Story,
  ) {}

  /**
   * Returns the class of the moving part. The first and the last key also hold the ends of the loop. The keys follow in
   * order: two different states at one moment would silently replace each other.
   */
  play(keys: readonly Key[], { start = 0, easing = this.story.easing }: Part = {}): string {
    const { seconds, opening = 0 } = this.story;
    const first = keys[0];
    const last = keys.at(-1);
    if (first === undefined || last === undefined) throw new Error("A loop needs at least one key");
    const frames: Record<number, string> = { 0: first[1], 100: last[1] };
    let before = { percent: 0, css: first[1] };
    for (const [second, css, ease] of keys) {
      const percent = this.percent(second);
      if (percent < before.percent || percent > 100)
        throw new Error(`The key at ${second} s goes back in time or out of the loop of ${seconds} s: ${css}`);
      if (percent === before.percent && css !== before.css)
        throw new Error(`Two states at ${second} s, one of them would be lost: ${before.css} and ${css}`);
      frames[percent] = ease === undefined ? css : `${css};animation-timing-function:${ease}`;
      before = { percent, css };
    }
    // A delay below zero starts the loop in its middle instead of waiting.
    const delay = (start - opening) % seconds;
    return this.motion.loop(frames, {
      seconds,
      delay: delay > 0 ? delay - seconds : delay,
      ...(easing === undefined ? {} : { easing }),
    });
  }

  /** The part rests, makes its changes one after another and holds the last one until the loop is over. */
  change(rest: string, changes: readonly Change[], part: Part = {}): string {
    const instant = (INSTANT / 100) * this.story.seconds;
    let current = rest;
    const keys = changes.flatMap(({ from, to, css }): Key[] => {
      const before = current;
      current = css;
      return from === to
        ? [
            [from, before, "step-end"],
            [from + instant, css],
          ]
        : [
            [from, before],
            [to, css],
          ];
    });
    return this.play([[0, rest], ...keys], part);
  }

  /** The part is seen only during the span: it comes up at its start and is gone by its end. */
  appear(
    { from, to }: Span,
    { rise, fall }: { readonly rise: number; readonly fall: number },
    part: Part = {},
  ): string {
    const shown = from + rise;
    return this.change(
      HIDDEN,
      [
        { from, to: shown, css: SHOWN },
        { from: Math.max(shown, to - fall), to, css: HIDDEN },
      ],
      part,
    );
  }

  private percent(second: number): number {
    return Number(((second / this.story.seconds) * 100).toFixed(DECIMALS));
  }
}
