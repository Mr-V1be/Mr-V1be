import { el, num } from "../../svg-markup.js";

/** In a hundredth of a second a fast part passes several units, so the second a loop opens at is told more precisely. */
const DELAY_DECIMALS = 3;

export interface LoopOptions {
  readonly seconds: number;
  /** Negative values start in the middle of the loop, so repeated parts do not move in step. */
  readonly delay?: number;
  readonly easing?: string;
}

/**
 * Collects the CSS loops of one image. Only `transform` and `opacity` belong in the keyframes: the browser redraws the
 * whole picture on every frame. The attributes of a shape must describe a complete still picture, because that is what
 * people with reduced motion see.
 */
export class Motion {
  private readonly frames = new Map<string, string>();
  private readonly rules: string[] = [];

  /** Returns the class to put on the moving element. Keys of `keyframes` are percents of the loop. */
  loop(
    keyframes: Readonly<Record<number, string>>,
    { seconds, delay = 0, easing = "ease-in-out" }: LoopOptions,
  ): string {
    const body = Object.entries(keyframes)
      .map(([percent, css]) => `${percent}%{${css}}`)
      .join("");
    const frames = this.frames.get(body) ?? `k${this.frames.size}`;
    this.frames.set(body, frames);
    const name = `m${this.rules.length}`;
    this.rules.push(
      `.${name}{animation:${frames} ${num(seconds)}s ${easing} ${num(delay, DELAY_DECIMALS)}s infinite both}`,
    );
    return name;
  }

  /** `transform-box` makes percentages and origins refer to the moving element itself. */
  render(): string {
    if (this.rules.length === 0) return "";
    const frames = [...this.frames].map(([body, name]) => `@keyframes ${name}{${body}}`);
    return el("style", {}, [
      `[class^=m]{transform-box:fill-box;transform-origin:center}`,
      ...frames,
      ...this.rules,
      "@media (prefers-reduced-motion:reduce){[class^=m]{animation:none}}",
    ]);
  }
}
