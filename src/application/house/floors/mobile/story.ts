import type { Motion } from "../../kit/motion.js";
import { HIDDEN, SHOWN, zoom } from "../../kit/states.js";
import { Timeline, becomes } from "../../kit/timeline.js";

/**
 * One booking told by three phones. Seconds of the loop when each thing starts. The loop opens on the finished booking,
 * the same picture people with reduced motion see, then everything is cleared for the next client.
 */
export const BEATS = {
  /** The Mini App closes and the visit of the previous client goes out of the calendar. */
  close: 1.4,
  clear: 2,
  /** Both are out of sight or free: pages go back to the beginning. */
  rewind: 3,
  /** The client writes the words one by one and sends them. */
  words: [2.7, 2.95, 3.2],
  send: 3.6,
  /** The bot is typing, then answers with a button. */
  typing: 4.3,
  answer: 5.4,
  /** The button in the chat opens the Mini App on the second phone. */
  tapPick: 6.5,
  open: 6.8,
  /** A free time is chosen, the page is confirmed. */
  tapSlot: 8.6,
  tapContinue: 9.9,
  booked: 10.2,
  /** The bot confirms, the booking lands in the master's calendar and gets its mark. */
  confirm: 11.3,
  land: 12.2,
  mark: 13,
} as const;

/** A short start and a long soft stop. */
const STORY = { seconds: 15, easing: "cubic-bezier(.42,.05,.2,1)" } as const;

/**
 * The clock of all three phones. What moves without a length is out of sight and must not be caught on its way; the
 * last state of a part has to match the first one in the picture.
 */
export const storyOf = (motion: Motion): Timeline => new Timeline(motion, STORY);

/** A button gives way under a touch and comes back. */
export function press(motion: Motion, at: number): string {
  return storyOf(motion).change(zoom(1), [becomes(zoom(0.94), at, 0.14), becomes(zoom(1), at + 0.18, 0.24)]);
}

/** The mark of a touch: it lands, holds for a moment and spreads away. */
export function touch(motion: Motion, at: number): string {
  const small = `${HIDDEN};${zoom(0.5)}`;
  return storyOf(motion).change(small, [
    becomes(`${SHOWN};${zoom(1)}`, at - 0.22, 0.22),
    becomes(`${HIDDEN};${zoom(1.5)}`, at + 0.16, 0.4),
    becomes(small, at + 0.6),
  ]);
}
