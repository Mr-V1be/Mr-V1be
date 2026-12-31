import { clipped } from "../../kit/clip.js";
import { check } from "../../kit/marks.js";
import { rounded, type Corners } from "../../kit/outlines.js";
import { PALETTE } from "../../kit/palette.js";
import { reuse } from "../../kit/reuse.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, group, path, rect, stroke } from "../../kit/shapes.js";
import { HIDDEN, SHOWN, shift } from "../../kit/states.js";
import { becomes } from "../../kit/timeline.js";
import { SCREEN, STATUS_BAR, type Phone } from "./device.js";
import { WORDS, line } from "./lettering.js";
import { SALON } from "./palette.js";
import { BEATS, press, storyOf, touch } from "./story.js";

const COLORS = {
  bar: PALETTE.white,
  line: "#C3D3DB",
  wallpaper: "#CFE0E6",
  bot: PALETTE.white,
  client: "#C4EFD0",
  tick: "#2E8F5C",
  muted: "#9AABB8",
  blue: PALETTE.blue,
  field: "#E3EBEF",
} as const;
/** Two lines of text and the air around them inside a bubble. */
const TWO_LINES = { height: 34, first: 9.9, second: 23.7 } as const;

const HEADER = { top: STATUS_BAR.ios, height: 20 } as const;
const FEED_TOP = HEADER.top + HEADER.height;
const MARGIN = 5;
const GAP = 5;
const PAD = 7;

/** One conversation from its date to the confirmation, top to bottom. */
const DATE_HEIGHT = 7;
const CLIENT_TOP = DATE_HEIGHT + GAP;
const BOT_TOP = CLIENT_TOP + TWO_LINES.height + GAP;
const BOT = { width: 76, text: 18, slit: 3, button: 20 } as const;
const BUTTON_TOP = BOT_TOP + BOT.text + BOT.slit;
const DONE_TOP = BUTTON_TOP + BOT.button + GAP;
const ROUND = DONE_TOP + TWO_LINES.height + GAP;
const TYPING = { width: 34, height: 18 } as const;

const ANSWER_FADE = 0.25;
const DOTS_SECONDS = 1.25;
const SCROLL_SECONDS = 0.6;
const REWIND = BEATS.send - 0.02;

const FEED = { top: FEED_TOP, height: ROUND + GAP } as const;
const FIELD = { x: MARGIN, y: FEED.top + FEED.height + 4, width: 66, height: 15 } as const;
/** The message while it is being written: a bar for every word. */
const TYPED = [
  { at: BEATS.words[0], offset: 0, width: 17 },
  { at: BEATS.words[1], offset: 20, width: 6 },
  { at: BEATS.words[2], offset: 29, width: 21 },
] as const;
const SEND = {
  x: SCREEN.width - MARGIN - FIELD.height / 2,
  y: FIELD.y + FIELD.height / 2,
  radius: FIELD.height / 2,
} as const;

/** Bubbles point at their author with one tight corner. */
const bubble = (x: number, y: number, width: number, height: number, fill: string, corners: Corners): string =>
  path(rounded({ x, y, width, height }, corners), fill);

const FROM_BOT: Corners = [8, 8, 8, 2];
const FROM_CLIENT: Corners = [8, 8, 2, 8];
const ABOVE_BUTTON: Corners = [8, 8, 3, 3];

function clientMessage(context: SceneContext): string {
  const [first, second] = ["Book a", "haircut"] as const;
  const ticks = 9;
  const width = PAD * 2 + context.measure(second, WORDS) + 6 + ticks;
  const x = SCREEN.width - MARGIN - width;
  const right = x + width - PAD + 1;
  const base = CLIENT_TOP + TWO_LINES.second + 3.3;
  return group([
    bubble(x, CLIENT_TOP, width, TWO_LINES.height, COLORS.client, FROM_CLIENT),
    line(context, first, x + PAD, CLIENT_TOP + TWO_LINES.first, PALETTE.ink),
    line(context, second, x + PAD, CLIENT_TOP + TWO_LINES.second, PALETTE.ink),
    stroke(
      `M${right - ticks} ${base - 2.6}l2.2 2.4l4 -5M${right - ticks + 5.2} ${base - 0.6}l.4 .4l4 -5`,
      COLORS.tick,
      1.4,
    ),
  ]);
}

function botMessage(): string {
  return group([
    bubble(MARGIN, BOT_TOP, BOT.width, BOT.text, COLORS.bot, ABOVE_BUTTON),
    ...[56, 40].map((width, index) => rect(MARGIN + PAD, BOT_TOP + 4.7 + index * 5.4, width, 3.2, COLORS.muted, 1.6)),
  ]);
}

function pickButton(context: SceneContext): string {
  return group([
    rect(MARGIN, BUTTON_TOP, BOT.width, BOT.button, COLORS.blue, 6),
    line(context, "Pick a time", MARGIN + BOT.width / 2, BUTTON_TOP + BOT.button / 2, PALETTE.ink, WORDS, "middle"),
  ]);
}

function typing(context: SceneContext): string {
  const middle = BOT_TOP + TYPING.height / 2;
  const dots = [-1, 0, 1].map((index) =>
    circle(MARGIN + TYPING.width / 2 + index * 7, middle, 2.2, COLORS.muted, {
      class: context.motion.loop(
        { 0: shift(0, 1), 30: shift(0, -2), 60: shift(0, 1), 100: shift(0, 1) },
        { seconds: DOTS_SECONDS, delay: index * 0.16 },
      ),
    }),
  );
  const seen = storyOf(context.motion).change(HIDDEN, [
    becomes(SHOWN, BEATS.typing, 0.2),
    // The answer covers the dots first, so the white bubble never blinks.
    becomes(HIDDEN, BEATS.answer + ANSWER_FADE, 0.1),
  ]);
  return group([bubble(MARGIN, BOT_TOP, TYPING.width, TYPING.height, COLORS.bot, FROM_BOT), ...dots], {
    opacity: 0,
    class: seen,
  });
}

function confirmation(context: SceneContext): string {
  const x = MARGIN + PAD;
  const mark = { x: x + 5.5, y: DONE_TOP + TWO_LINES.first };
  return group([
    bubble(MARGIN, DONE_TOP, BOT.width, TWO_LINES.height, COLORS.bot, FROM_BOT),
    circle(mark.x, mark.y, 5.5, SALON.done),
    check(mark.x, mark.y, 2.65, PALETTE.ink, 1.6),
    line(context, "Done", x + 15, DONE_TOP + TWO_LINES.first, PALETTE.ink),
    line(context, "Wed 10 AM", x, DONE_TOP + TWO_LINES.second, PALETTE.ink),
  ]);
}

function date(): string {
  return (
    rect((SCREEN.width - 30) / 2, 0, 30, DATE_HEIGHT, "#B7CDD6", DATE_HEIGHT / 2) +
    rect((SCREEN.width - 18) / 2, DATE_HEIGHT / 2 - 1.3, 18, 2.6, "#F4F9FB", 1.3)
  );
}

/** The conversation that is already over, and the same one happening again right below it. */
function conversations(context: SceneContext, top: number): string[] {
  const { motion } = context;
  const spoken = reuse(context, group([date(), clientMessage(context), confirmation(context)]))();
  const message = reuse(context, botMessage())();
  const button = reuse(context, pickButton(context))();
  const answered = storyOf(motion).change(SHOWN, [becomes(HIDDEN, REWIND), becomes(SHOWN, BEATS.answer, ANSWER_FADE)]);
  return [
    group([spoken, message, button], { transform: `translate(0 ${top})` }),
    group(
      [
        spoken,
        typing(context),
        group([message, group([button], { class: press(motion, BEATS.tapPick) })], { class: answered }),
        circle(MARGIN + BOT.width / 2, BUTTON_TOP + BOT.button / 2, 8, PALETTE.ink, {
          opacity: 0,
          "fill-opacity": 0.24,
          class: touch(motion, BEATS.tapPick),
        }),
      ],
      { transform: `translate(0 ${top + ROUND})` },
    ),
  ];
}

/**
 * Messages push the feed up as in a real chat. After a whole conversation the feed has moved by exactly its height, so
 * the new conversation stands where the old one stood and the feed can go back unnoticed. It does so right before it
 * starts to move: on screens where the height is not a whole number of pixels the edges of letters would flicker at
 * rest.
 */
function feed(context: SceneContext): string {
  const scrolled = (contentEnd: number) => shift(0, -contentEnd);
  const scroll = storyOf(context.motion).change(scrolled(ROUND), [
    becomes(scrolled(0), REWIND),
    becomes(scrolled(BOT_TOP), BEATS.send, SCROLL_SECONDS),
    becomes(scrolled(BOT_TOP + TYPING.height + GAP), BEATS.typing, SCROLL_SECONDS),
    becomes(scrolled(DONE_TOP), BEATS.answer, SCROLL_SECONDS),
    becomes(scrolled(ROUND), BEATS.confirm, SCROLL_SECONDS),
  ]);
  const area = { x: 0, y: FEED.top, width: SCREEN.width, height: FEED.height };
  return clipped(context, area, [group(conversations(context, FEED.top + GAP), { class: scroll })]);
}

function header(): string[] {
  const middle = HEADER.top + HEADER.height / 2;
  const avatar = { x: 22, y: middle };
  const scissors = [
    stroke(
      `M${avatar.x - 2.2} ${avatar.y + 1.6}L${avatar.x + 2.6} ${avatar.y - 4.4}` +
        `M${avatar.x + 2.2} ${avatar.y + 1.6}L${avatar.x - 2.6} ${avatar.y - 4.4}`,
      PALETTE.ink,
      1.4,
    ),
    ...[-1, 1].map((side) =>
      circle(avatar.x + side * 2.7, avatar.y + 3.1, 1.6, "none", { stroke: PALETTE.ink, "stroke-width": 1.3 }),
    ),
  ];
  return [
    rect(0, 0, SCREEN.width, FEED.top, COLORS.bar),
    rect(0, FEED.top - 0.8, SCREEN.width, 0.8, COLORS.line),
    stroke(`M9 ${middle - 3.4}l-3.4 3.4l3.4 3.4`, COLORS.blue, 1.8),
    circle(avatar.x, avatar.y, 7.4, SALON.orange),
    ...scissors,
    rect(34, middle - 5, 36, 4.2, PALETTE.ink, 2.1),
    rect(34, middle + 2, 24, 3.2, COLORS.muted, 1.6),
  ];
}

function input(context: SceneContext): string[] {
  const { motion } = context;
  const story = storyOf(motion);
  const middle = FIELD.y + FIELD.height / 2;
  const start = FIELD.x + 8;
  const written = (at: number) => story.change(HIDDEN, [becomes(SHOWN, at, 0.12), becomes(HIDDEN, BEATS.send, 0.12)]);
  const words = TYPED.map(({ at, offset, width }) =>
    rect(start + offset, middle - 1.8, width, 3.6, PALETTE.ink, 1.8, { opacity: 0, class: written(at) }),
  );
  const hint = story.change(SHOWN, [
    becomes(HIDDEN, BEATS.words[0] - 0.1, 0.1),
    becomes(SHOWN, BEATS.send + 0.15, 0.25),
  ]);
  return [
    rect(0, FEED.top + FEED.height, SCREEN.width, SCREEN.height - FEED.top - FEED.height, COLORS.bar),
    rect(0, FEED.top + FEED.height, SCREEN.width, 0.8, COLORS.line),
    rect(FIELD.x, FIELD.y, FIELD.width, FIELD.height, COLORS.field, FIELD.height / 2),
    rect(start, middle - 1.6, 30, 3.2, "#B4C2CC", 1.6, { class: hint }),
    ...words,
    group(
      [
        circle(SEND.x, SEND.y, SEND.radius, COLORS.blue),
        stroke(`M${SEND.x} ${SEND.y + 3.4}v-6.8M${SEND.x - 3} ${SEND.y - 0.4}l3 -3l3 3`, PALETTE.ink, 1.8),
      ],
      { class: press(motion, BEATS.send - 0.14) },
    ),
  ];
}

export const chat: Phone = {
  platform: "ios",
  screen: (context, bars) => [
    rect(0, 0, SCREEN.width, SCREEN.height, COLORS.wallpaper),
    feed(context),
    ...header(),
    ...input(context),
    bars.status(PALETTE.ink),
    bars.gesture(PALETTE.ink),
  ],
};
