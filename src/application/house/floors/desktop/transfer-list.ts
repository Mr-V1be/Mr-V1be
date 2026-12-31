import { clipped } from "../../kit/clip.js";
import type { SceneContext } from "../../kit/scene.js";
import { box, circle, group, rect, stroke } from "../../kit/shapes.js";
import { HIDDEN, SHOWN, shift } from "../../kit/states.js";
import type { Rect } from "../../layout.js";
import { FILES, PAGE, drawFile, sentAt, waitedOffline, type SharedFile } from "./files.js";
import { UI } from "./palette.js";
import { POPPED, SHRUNK, STORY, storyOf } from "./story.js";
import { BADGE, PAD, WORD, WORD_DROP, drawDoneBadge } from "./window-parts.js";

const PITCH = 19;
const ROWS = 5;
const MARGIN = 2;
/** The list holds exactly `ROWS` steps between two margins, so a resting list never shows a cut row. */
export const LIST_HEIGHT = PITCH * ROWS + MARGIN * 2;
const CARD_INSET = 3;
const BAR = { top: 9, height: 4 } as const;
const LINE = 3.2;
/** Marks appear in this time. */
const POP = 0.3;

/**
 * How far a filling is pulled out of its track; an empty one goes a unit further, so its edge never shines through the
 * clip.
 */
const fillShift = (share: number, width: number) => (share - 1) * (width + 1);

interface Columns {
  readonly icon: number;
  readonly bar: number;
  readonly barWidth: number;
  readonly badge: number;
}

/**
 * The newest row is on top and pushes the others down, like in every list of transfers, so the list is always full.
 * From the top: the card of the update, the files of the batch, the last files of the batch before.
 */
export function drawTransferList(context: SceneContext, list: Rect): string {
  const icon = list.x + PAD;
  const badge = list.x + list.width - PAD - BADGE;
  const bar = icon + PAGE.width + PAD;
  const columns: Columns = { icon, bar, barWidth: badge - BADGE - PAD - bar, badge };
  const slot = (index: number) => list.y + MARGIN + index * PITCH;
  const added = FILES.flatMap((file) => file.added ?? []);
  const at = (rows: number) => shift(0, rows * PITCH);
  const scroll = storyOf(context.motion).change(at(0), [
    { ...STORY.roomForUpdate, css: at(1) },
    { ...STORY.changeover, css: at(-added.length) },
    ...added.map((span, index) => ({ ...span, css: at(index + 1 - added.length) })),
  ]);
  const newestFirst = FILES.toReversed();
  const strip = [
    drawUpdateCard(
      context,
      { x: list.x + CARD_INSET, y: slot(-1) + MARGIN, width: list.width - CARD_INSET * 2, height: PITCH - MARGIN * 2 },
      columns,
    ),
    ...newestFirst.map((file, index) => drawTransfer(context, file, columns, slot(index))),
    ...newestFirst.slice(0, added.length).map((file, index) => drawFinishedRow(file, columns, slot(ROWS + index))),
  ];
  return clipped(context, list, [group(strip, { class: scroll })]);
}

function drawRow(file: SharedFile, { icon, bar, barWidth, badge }: Columns, y: number): string {
  const top = y + (PITCH - PAGE.height) / 2;
  return group([
    drawFile(file.kind, icon, top),
    rect(bar, top + 0.6, file.name, LINE, UI.text, LINE / 2),
    rect(bar + barWidth - file.size, top + 0.6, file.size, LINE, UI.faint, LINE / 2),
    rect(bar, top + BAR.top, barWidth, BAR.height, UI.track, BAR.height / 2),
    circle(badge, y + PITCH / 2, BADGE - 0.8, "none", { stroke: UI.track, "stroke-width": 1.6 }),
  ]);
}

const barTop = (y: number) => y + (PITCH - PAGE.height) / 2 + BAR.top;

function drawFinishedRow(file: SharedFile, columns: Columns, y: number): string {
  return group([
    drawRow(file, columns, y),
    rect(columns.bar, barTop(y), columns.barWidth, BAR.height, UI.done, BAR.height / 2),
    drawDoneBadge(columns.badge, y + PITCH / 2),
  ]);
}

function drawTransfer(context: SceneContext, file: SharedFile, columns: Columns, y: number): string {
  const story = storyOf(context.motion);
  const { bar, barWidth, badge } = columns;
  const track: Rect = { x: bar, y: barTop(y), width: barWidth, height: BAR.height };
  const middle = y + PITCH / 2;
  const sent = sentAt(file);
  const finished = { from: sent, to: sent + POP };
  const complete = file.still === 1 ? 1 : 0;
  const at = (share: number) => shift(fillShift(share, barWidth));
  const fill = story.change(at(1), [
    { ...STORY.changeover, css: at(0) },
    ...file.transfer.map(({ from, to, share }) => ({ from, to, css: at(share) })),
  ]);
  const finish = story.change(SHOWN, [
    { ...STORY.changeover, css: HIDDEN },
    { ...finished, css: SHOWN },
  ]);
  const pop = story.change(POPPED, [
    { ...STORY.changeover, css: SHRUNK },
    { ...finished, css: POPPED },
  ]);
  return group([
    drawRow(file, columns, y),
    clipped(context, { ...track, radius: BAR.height / 2 }, [
      box(track, UI.progress, BAR.height / 2, {
        class: fill,
        transform: `translate(${fillShift(file.still, barWidth)} 0)`,
      }),
      box(track, UI.done, 0, { class: finish, opacity: complete }),
    ]),
    ...(waitedOffline(file) ? [drawQueueBadge(context, badge, middle)] : []),
    group([drawDoneBadge(badge, middle)], { class: pop, opacity: complete }),
  ]);
}

/** A small clock: the file waits for the connection. */
function drawQueueBadge({ motion }: SceneContext, x: number, y: number): string {
  const wait = storyOf(motion).change(HIDDEN, [
    { ...STORY.offline, css: SHOWN },
    { ...STORY.online, css: HIDDEN },
  ]);
  return group(
    [
      circle(x, y, BADGE - 0.8, UI.main, { stroke: UI.offline, "stroke-width": 1.6 }),
      stroke(`M${x} ${y - 2}V${y + 0.2}L${x + 1.6} ${y + 1.2}`, UI.offline, 1.2),
    ],
    { class: wait, opacity: 0 },
  );
}

/** The card fills itself like a progress bar, then the word and the mark confirm the new version. */
function drawUpdateCard(context: SceneContext, card: Rect, { icon, bar, badge }: Columns): string {
  const story = storyOf(context.motion);
  const middle = card.y + card.height / 2;
  const baseline = middle + WORD_DROP;
  const stem = "Updat";
  const ending = bar + context.measure(stem, WORD);
  const at = (share: number) => shift(fillShift(share, card.width));
  const { from: installed, to: confirmed } = STORY.updateDone;
  const turn = (installed + confirmed) / 2;
  const appear = (start: string, end: string, from: number, to: number) =>
    story.change(start, [
      { from, to, css: end },
      { ...STORY.changeover, css: start },
    ]);
  const arrow = icon + PAGE.width / 2;
  const parts = [
    clipped(context, { ...card, radius: 4 }, [
      box(card, UI.update),
      box(card, UI.installed, 0, { class: appear(at(0), at(1), STORY.updateInstalls.from, STORY.updateInstalls.to) }),
    ]),
    stroke(`M${arrow} ${middle - 5}v6m-2.8 -2.6l2.8 2.8l2.8 -2.8M${arrow - 4.4} ${middle + 4.6}h8.8`, UI.onUpdate, 1.6),
    context.text(stem, bar, baseline, WORD, UI.onUpdate),
    group([context.text("ing", ending, baseline, WORD, UI.onUpdate)], {
      class: appear(SHOWN, HIDDEN, installed, turn),
      opacity: 0,
    }),
    group([context.text("ed", ending, baseline, WORD, UI.onUpdate)], { class: appear(HIDDEN, SHOWN, turn, confirmed) }),
    group([drawDoneBadge(badge, middle)], { class: appear(SHRUNK, POPPED, installed, confirmed) }),
  ];
  return group(parts, { class: appear(HIDDEN, SHOWN, STORY.updateArrives.from, STORY.updateArrives.to) });
}
