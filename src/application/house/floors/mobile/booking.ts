import { circle, group, rect } from "../../kit/shapes.js";
import { HIDDEN, SHOWN, fade, shift } from "../../kit/states.js";
import { becomes } from "../../kit/timeline.js";
import type { Rect } from "../../layout.js";
import { CORNER, SCREEN, type Phone } from "./device.js";
import { homeScreen } from "./home.js";
import { COLORS, TARGETS, appHeader, bookedPage, centre, timePage } from "./pages.js";
import { BEATS, press, storyOf, touch } from "./story.js";

const SHEET_SECONDS = 0.75;
const PUSH_SECONDS = 0.7;
const CHOICE_SECONDS = 0.2;

/**
 * The Mini App slides over the home screen when the chat opens it, asks for a time, confirms the booking and slides
 * away.
 */
export const booking: Phone = {
  platform: "android",
  screen(context, bars) {
    const { motion } = context;
    const story = storyOf(motion);
    const here = shift(0);
    const below = shift(0, SCREEN.height);
    const before = shift(-SCREEN.width);
    const after = shift(SCREEN.width);
    const sheet = story.change(here, [
      becomes(below, BEATS.close, SHEET_SECONDS),
      becomes(here, BEATS.open, SHEET_SECONDS),
    ]);
    const time = story.change(before, [becomes(here, BEATS.rewind), becomes(before, BEATS.booked, PUSH_SECONDS)]);
    const booked = story.change(here, [becomes(after, BEATS.rewind), becomes(here, BEATS.booked, PUSH_SECONDS)]);
    const mark = (target: Rect, at: number) => {
      const { x, y } = centre(target);
      return circle(x, y, 8, COLORS.ink, { opacity: 0, "fill-opacity": 0.24, class: touch(motion, at) });
    };
    const page = timePage(context, {
      slotPress: press(motion, BEATS.tapSlot),
      chosen: story.change(SHOWN, [becomes(HIDDEN, BEATS.rewind), becomes(SHOWN, BEATS.tapSlot, CHOICE_SECONDS)]),
      veil: story.change(HIDDEN, [becomes(fade(0.6), BEATS.rewind), becomes(HIDDEN, BEATS.tapSlot, CHOICE_SECONDS)]),
      nextPress: press(motion, BEATS.tapContinue),
    });
    return [
      ...homeScreen(context),
      bars.gesture(COLORS.ink),
      group(
        [
          rect(0, 0, SCREEN.width, SCREEN.height, COLORS.paper, CORNER.android),
          group(bookedPage(context), { class: booked }),
          // Out of sight in the still picture: there the booking is already confirmed.
          group([...page, mark(TARGETS.slot, BEATS.tapSlot), mark(TARGETS.next, BEATS.tapContinue)], {
            transform: `translate(${-SCREEN.width} 0)`,
            class: time,
          }),
          ...appHeader(),
          bars.gesture(COLORS.ink),
        ],
        { class: sheet },
      ),
      // The clock belongs to the phone: it stays while the app slides under it.
      bars.status(COLORS.ink),
    ];
  },
};
