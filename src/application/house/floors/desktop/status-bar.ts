import type { SceneContext } from "../../kit/scene.js";
import { box, circle, group, rect, stroke } from "../../kit/shapes.js";
import { HIDDEN, SHOWN } from "../../kit/states.js";
import type { Change, Span } from "../../kit/timeline.js";
import type { Rect } from "../../layout.js";
import { UI } from "./palette.js";
import { STORY, storyOf } from "./story.js";
import { BADGE, PAD, WORD, WORD_DROP } from "./window-parts.js";

interface Status {
  readonly word: string;
  readonly ink: string;
  /** Color of the bar when it differs from the usual one; only the lost connection recolors it. */
  readonly alarm?: string;
}

const SYNCING: Status = { word: "Syncing", ink: UI.text };
const OFFLINE: Status = { word: "Offline", ink: UI.onOffline, alarm: UI.offline };
const SYNCED: Status = { word: "Synced", ink: UI.done };
/** What the bar turns to, in the order of the story. It begins the loop with the last of them. */
const TURNS: readonly (Span & { readonly status: Status })[] = [
  { ...STORY.changeover, status: SYNCING },
  { ...STORY.offline, status: OFFLINE },
  { ...STORY.online, status: SYNCING },
  { ...STORY.synced, status: SYNCED },
];
const FIRST = SYNCED;
const STILL = SYNCING;
const BLINK = 0.12;

/** One word leaves before the next one comes, so two of them never mix. */
function turnsOf(status: Status): readonly Change[] {
  return TURNS.flatMap(({ from, to, status: next }, index) => {
    const previous = TURNS[index - 1]?.status ?? FIRST;
    const middle = (from + to) / 2;
    if (previous === status) return [{ from, to: middle, css: HIDDEN }];
    return next === status ? [{ from: middle, to, css: SHOWN }] : [];
  });
}

/**
 * The ground changes in a blink while there is no word on it: navy and amber make a muddy mix, nobody should see it
 * stand.
 */
function betweenWords({ from, to }: Span): Span {
  const middle = (from + to) / 2;
  return { from: middle - BLINK / 2, to: middle + BLINK / 2 };
}

export function drawStatusBar(context: SceneContext, bar: Rect): string {
  const story = storyOf(context.motion);
  const alarm = story.change(HIDDEN, [
    { ...betweenWords(STORY.offline), css: SHOWN },
    { ...betweenWords(STORY.online), css: HIDDEN },
  ]);
  return group([
    box(bar, UI.status),
    box(bar, UI.offline, 0, { class: alarm, opacity: 0 }),
    ...[SYNCING, OFFLINE, SYNCED].map((status) =>
      group(drawStatus(context, status, bar), {
        class: story.change(status === FIRST ? SHOWN : HIDDEN, turnsOf(status)),
        opacity: status === STILL ? 1 : 0,
      }),
    ),
  ]);
}

function drawStatus(context: SceneContext, { word, ink, alarm }: Status, bar: Rect): string[] {
  const middle = bar.y + bar.height / 2;
  const network = bar.x + PAD + NETWORK_REACH;
  return [
    ...drawNetwork(network, middle, ink, alarm),
    context.text(word, network + NETWORK_REACH + PAD, middle + WORD_DROP, WORD, ink),
    drawReceiver(bar.x + bar.width - PAD - BADGE, middle, ink, alarm === undefined ? 0.75 : 0.35),
  ];
}

/** The laptop on the other end of the line, pale while it is out of reach. */
function drawReceiver(x: number, middle: number, ink: string, opacity: number): string {
  return group(
    [
      rect(x - 3.3, middle - 4, 6.6, 5.2, "none", 1.2, { stroke: ink, "stroke-width": 1.4 }),
      stroke(`M${x - 4.3} ${middle + 3.8}h8.6`, ink, 1.4),
    ],
    { opacity },
  );
}

/** Half of the width of the network sign. */
const NETWORK_REACH = 6.6;

/** Dimmed waves with a crossed line are the network that is gone; `ground` cuts the line out of them. */
function drawNetwork(x: number, middle: number, ink: string, ground?: string): string[] {
  const foot = middle + 4;
  const waves = stroke(
    `M${x - 3} ${foot - 3.4}a4.2 4.2 0 0 1 6 0M${x - 5.8} ${foot - 6.2}a8.2 8.2 0 0 1 11.6 0`,
    ink,
    1.7,
    ground === undefined ? {} : { opacity: 0.45 },
  );
  const cross = `M${x - 4.6} ${middle - 5.4}l10.4 10.4`;
  return [
    waves,
    circle(x, foot - 0.4, 1.5, ink),
    ...(ground === undefined ? [] : [stroke(cross, ground, 3.9), stroke(cross, ink, 1.7)]),
  ];
}
