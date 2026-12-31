import type { SceneContext } from "../../kit/scene.js";
import { HIDDEN, SHOWN, fade, shift } from "../../kit/states.js";
import { Timeline, type Span } from "../../kit/timeline.js";
import { PULSE_SECONDS } from "../../shell/pulse.js";
import { sourcePorts } from "../../shell/shaft.js";
import { thin, type Route, type Step } from "./route.js";

/**
 * One loop of the basement: four loops of the lights in the shaft, so the story meets them at the same places every
 * time.
 */
const LOOP = PULSE_SECONDS * 4;
/** One breath of the cat and one turn of a fan. */
export const CALM = 5;

/**
 * Seconds of the story. A request comes down its wire from the house, goes through the switch to a server, and the
 * server asks the disks; the answer returns the same way and leaves by its own wire. Then the disks send a copy to the
 * tape library, and the house learns that the copy is safe.
 */
export const BEAT = {
  request: { from: 0.5, to: 2.3 },
  requestIn: { from: 2.3, to: 2.75 },
  switchIn: { from: 2.7, to: 3.8 },
  requestOut: { from: 3.1, to: 3.55 },
  toCompute: { from: 3.55, to: 4.65 },
  compute: { from: 4.55, to: 5.8 },
  toStorage: { from: 5.35, to: 6.45 },
  storage: { from: 6.35, to: 7.7 },
  fromStorage: { from: 7.2, to: 8.3 },
  reply: { from: 8.2, to: 9.3 },
  fromCompute: { from: 8.8, to: 9.9 },
  answerIn: { from: 9.9, to: 10.35 },
  switchOut: { from: 10.3, to: 11.4 },
  answerOut: { from: 10.75, to: 11.2 },
  leave: { from: 11.2, to: 13.1 },
  copy: { from: 13.4, to: 15.3 },
  fetch: { from: 15.4, to: 16.8 },
  write: { from: 16.7, to: 19.1 },
  store: { from: 19, to: 20.4 },
  report: { from: 20.8, to: 22.7 },
} as const satisfies Readonly<Record<string, Span>>;

/**
 * The story starts at such a second that a request comes out of the socket together with a light that came down the
 * pipe.
 */
function startOf(context: SceneContext): number {
  const wait = (sourcePorts(context)[0]?.arrives ?? 0) - BEAT.request.from;
  return wait - Math.floor(wait / PULSE_SECONDS) * PULSE_SECONDS;
}

export const storyOf = (context: SceneContext): Timeline =>
  new Timeline(context.motion, { seconds: LOOP, opening: -startOf(context) });

/** Moves a span to the nearest place where it ends together with the departure of a light up the pipe. */
export function meeting(context: SceneContext, { from, to }: Span, departs: number): Span {
  const late = startOf(context) + to - departs;
  const later = Math.round(late / PULSE_SECONDS) * PULSE_SECONDS - late;
  return { from: from + later, to: to + later };
}

/** Seconds, and the largest shares of a short span. */
const GLOW = { rise: 0.25, fall: 0.7, riseShare: 0.25, fallShare: 0.5 } as const;

/** A lamp that is dark at rest and glows during every span. */
export function glow(context: SceneContext, ...spans: readonly Span[]): string {
  return storyOf(context).change(
    HIDDEN,
    spans.flatMap(({ from, to }) => {
      const rise = Math.min(GLOW.rise, (to - from) * GLOW.riseShare);
      const fall = Math.min(GLOW.fall, (to - from) * GLOW.fallShare);
      return [
        { from, to: from + rise, css: SHOWN },
        { from: to - fall, to, css: HIDDEN },
      ];
    }),
  );
}

/** Share of the way passed at a share of the time: a soft start and a soft stop. */
function eased(time: number): number {
  const soft = time * time * (3 - 2 * time);
  return time * 0.55 + soft * 0.45;
}

function timeOf(distance: number): number {
  let [low, high] = [0, 1];
  for (let step = 0; step < 24; step++) {
    const middle = (low + high) / 2;
    if (eased(middle) < distance) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/** Before and after its way a thing is out of sight; it jumps between the two so fast that nobody sees it. */
const INSTANT = 0.01;

/**
 * Moves a thing drawn around the origin along the route; outside the span it is invisible. Where nothing covers the
 * ends of the route, it appears and disappears over the distance `fading`.
 */
export function travel(context: SceneContext, { samples, length }: Route, { from, to }: Span, fading = 0): string {
  const visible = (distance: number) =>
    fading === 0 ? 1 : Math.min(1, distance / fading, (length - distance) / fading);
  const steps = thin(
    samples.map(({ x, y, at }) => ({ x, y, second: from + (to - from) * timeOf(at / length), shown: visible(at) })),
  );
  const [first, last] = [steps[0], steps.at(-1)];
  if (first === undefined || last === undefined) throw new Error("The route is empty");
  const place = ({ x, y }: Step) => shift(x, y);
  const css = (step: Step) => `${fade(step.shown)};${place(step)}`;
  const steady = (index: number) => steps.slice(Math.max(0, index - 1), index + 2).every(({ shown }) => shown === 1);
  return storyOf(context).play(
    [
      [from - INSTANT, css({ ...first, shown: 0 })],
      ...steps.map(
        (step, index) =>
          [step.second, index > 0 && index < steps.length - 1 && steady(index) ? place(step) : css(step)] as const,
      ),
      [to + INSTANT, css({ ...last, shown: 0 })],
    ],
    { easing: "linear" },
  );
}
