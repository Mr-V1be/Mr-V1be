import type { Motion } from "../../kit/motion.js";
import { HIDDEN, SHOWN, zoom } from "../../kit/states.js";
import { Timeline, type Span } from "../../kit/timeline.js";

const LOOP_SECONDS = 20;

/**
 * The plot in seconds. It opens on the finished work, so the first frame is the richest one: an update installs itself
 * and restarts the app, the next batch goes file by file, the connection breaks, the queue grows, everything leaves at
 * once.
 */
export const STORY = {
  /** The rows make room first, then the card shows up whole: its word is never cut by the edge of the list. */
  roomForUpdate: { from: 1.3, to: 1.8 },
  updateArrives: { from: 1.7, to: 2 },
  updateInstalls: { from: 2.3, to: 3.5 },
  updateDone: { from: 3.5, to: 3.9 },
  windowCloses: { from: 5, to: 5.3 },
  /** The sign of the app stands on the empty desktop only while there is no window over it. */
  splashAppears: { from: 5.25, to: 5.45 },
  /** Nobody sees the window here: everything in it takes the look of the next batch. */
  changeover: { from: 5.45, to: 5.55 },
  splashLeaves: { from: 5.65, to: 5.8 },
  windowOpens: { from: 5.75, to: 6.15 },
  offline: { from: 11.95, to: 12.35 },
  online: { from: 15, to: 15.4 },
  synced: { from: 18, to: 18.4 },
} as const satisfies Record<string, Span>;

export const storyOf = (motion: Motion): Timeline => new Timeline(motion, { seconds: LOOP_SECONDS });

/** A mark or a file that pops up at its own center. */
export const POPPED = `${SHOWN};${zoom(1)}`;
export const SHRUNK = `${HIDDEN};${zoom(0.5)}`;
