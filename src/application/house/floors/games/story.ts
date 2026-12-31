import type { SceneContext } from "../../kit/scene.js";
import { Timeline, type Span } from "../../kit/timeline.js";
import type { Rect } from "../../layout.js";

/** One loop of the floor. All parts share it, so a press on the pad and its answer on the screen never drift apart. */
export const LOOP_SECONDS = 20;

/** Both games are drawn in dots of their own screen: one dot is one unit of the scene. */
export const SCREEN: Rect = { x: 0, y: 0, width: 176, height: 128 };

/**
 * The story in seconds. The page opens on two finished games: the turnip is pulled out, then snow buries the town and
 * is dug away. After that a new sheet comes down and the first game grows again: a sketch, a prototype, an early build,
 * the release.
 */
export const STORY = {
  /** Presses of the button that pulls. */
  pulls: [0.8, 1.9, 3],
  release: 3.4,
  storm: { from: 5, to: 7.1 },
  snow: { from: 5.4, to: 6.6 },
  /** Presses of the button that digs. */
  digs: [7.2, 8.65],
  windows: 9.95,
  lamps: { from: 10.1, to: 10.7 },
  sheet: { from: 12, to: 12.5 },
  strokes: {
    ground: { from: 12.5, to: 12.8 },
    body: { from: 13.1, to: 13.6 },
    leaves: { from: 13.8, to: 14.2 },
    crew: { from: 14.35, to: 14.85 },
    bar: { from: 15.1, to: 15.3 },
    yard: { from: 15.45, to: 15.75 },
  },
  prototype: { from: 16.2, to: 16.75 },
  /** The first press of all is tried on the prototype. */
  trial: 17.1,
  early: { from: 17.9, to: 18.45 },
  finished: { from: 18.85, to: 19.4 },
} as const satisfies Record<string, Span | number | readonly number[] | Record<string, Span>>;

/** The sheet lies over the finished game: under it the game goes back to its first frame. */
export const COVERED = 14;

export const storyOf = ({ motion }: SceneContext): Timeline =>
  new Timeline(motion, { seconds: LOOP_SECONDS, easing: "linear" });

/** For parts that jump from one state to the next one, as the pictures of a game do. */
export const JUMPS = { easing: "step-end" } as const;
