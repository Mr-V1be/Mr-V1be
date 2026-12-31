import { PALETTE } from "../../../kit/palette.js";
import type { SceneContext } from "../../../kit/scene.js";
import { box, circle, group, rect } from "../../../kit/shapes.js";
import { HIDDEN, SHOWN, shift, turn } from "../../../kit/states.js";
import { becomes } from "../../../kit/timeline.js";
import type { Rect } from "../../../layout.js";
import { panel } from "../grid.js";
import { cells, type Point } from "../marks.js";
import { TONE } from "../palette.js";
import { BEAT, storyOf } from "../story.js";

/** A tape cassette: a label above, two reels behind a dark window below. */
const TAPE = {
  width: 27,
  height: 17,
  label: { x: 3, y: 2.6, width: 21, height: 3.8 },
  window: { x: 4.5, y: 8.4, width: 18, height: 6.6 },
  reel: { radius: 2.5, tooth: 1.2, at: [9, 18] },
} as const;
const SHELF = { x: 2.8, top: 4.5, step: 22, plate: 2, width: 31 } as const;
/** The recorder is open on the left, so a cassette slides into it along its shelf and stays in sight. */
const RECORDER = {
  x: 36,
  opening: { y: 2.5, right: 3 },
  tape: 37.5,
  lamp: { x: 46.2, y: 35, radius: 4.4 },
  bar: { x: 54.6, y: 33.2, width: 10, height: 3.6 },
} as const;
const TURNS = 3;
/** A new copy makes the old one outdated in this time. */
const OUTDATED_SECONDS = 0.6;

const labelOf = (x: number, y: number): Rect => ({ ...TAPE.label, x: x + TAPE.label.x, y: y + TAPE.label.y });

function drawTape(x: number, y: number, body: string, label: string, spin?: string): readonly string[] {
  const { window: glass, reel } = TAPE;
  const middle = y + glass.y + glass.height / 2;
  return [
    rect(x, y, TAPE.width, TAPE.height, body, 2),
    box(labelOf(x, y), label, 1),
    rect(x + glass.x, y + glass.y, glass.width, glass.height, TONE.bay, glass.height / 2),
    ...reel.at.map((shift) =>
      group(
        [
          circle(x + shift, middle, reel.radius, body),
          rect(x + shift - reel.tooth / 2, middle - reel.radius, reel.tooth, reel.radius * 2, TONE.bay),
        ],
        { class: spin },
      ),
    ),
  ];
}

/** Everything that moves while the cassette goes to the recorder and back with a fresh copy. */
function moves(context: SceneContext, reach: number) {
  const story = storyOf(context);
  const { copy, fetch, write, store } = BEAT;
  const half = (write.from + write.to) / 2;
  return {
    tape: story.change(shift(0), [
      { ...fetch, css: shift(reach) },
      { ...store, css: shift(0) },
    ]),
    spin: story.change(turn(0), [{ ...write, css: turn(360 * TURNS) }, becomes(turn(0), write.to)]),
    /** The copy is safe: lit at rest, dark from the start of a new copy until its cassette is back on the shelf. */
    safe: story.change(SHOWN, [
      becomes(HIDDEN, copy.from, OUTDATED_SECONDS),
      { from: store.to - 0.2, to: store.to + 0.2, css: SHOWN },
    ]),
    /** The label of an outdated copy; it changes while the recorder writes. */
    stale: story.change(HIDDEN, [
      becomes(SHOWN, copy.from, OUTDATED_SECONDS),
      { from: half - 0.3, to: half + 0.3, css: HIDDEN },
    ]),
    write: story.appear(write, { rise: 0.3, fall: 0.3 }),
  };
}

/** The tape library: the cassette of the day goes from its shelf to the recorder and comes back with a fresh copy. */
export function drawLibrary(context: SceneContext, unit: number): readonly string[] {
  const { x, y, width, height } = panel("backup", unit, 3);
  const { opening, lamp } = RECORDER;
  const home = { x: x + SHELF.x, y: y + SHELF.top };
  const under = home.y + TAPE.height;
  const move = moves(context, RECORDER.tape - SHELF.x);
  const bar: Rect = { ...RECORDER.bar, x: x + RECORDER.bar.x, y: y + RECORDER.bar.y };
  const [lampX, lampY] = [x + lamp.x, y + lamp.y];
  const stale = labelOf(home.x, home.y);
  const shelves: readonly Point[] = [
    [x + 1, under],
    [x + 1, under + SHELF.step],
  ];
  return [
    rect(x, y, width, height, TONE.bay, 2),
    rect(x + RECORDER.x, y, width - RECORDER.x, height, TONE.face, 2),
    rect(x + RECORDER.x - 1, y + opening.y, width - RECORDER.x - opening.right + 1, under - y - opening.y, TONE.bay),
    cells(shelves, SHELF.width, SHELF.plate, TONE.mark),
    ...drawTape(home.x, home.y + SHELF.step, TONE.mark, TONE.faceDark),
    group(
      [
        ...drawTape(home.x, home.y, PALETTE.cream, TONE.safe, move.spin),
        box(stale, PALETTE.orange, 1, { opacity: 0, class: move.stale }),
      ],
      { class: move.tape },
    ),
    circle(lampX, lampY, lamp.radius + 2.2, TONE.bay),
    circle(lampX, lampY, lamp.radius, TONE.faceDark),
    group(
      [
        circle(lampX, lampY, lamp.radius + 4.4, PALETTE.green, { opacity: 0.25 }),
        circle(lampX, lampY, lamp.radius, PALETTE.green),
      ],
      { class: move.safe },
    ),
    box(bar, TONE.bay, 1),
    box(bar, PALETTE.green, 1, { opacity: 0, class: move.write }),
  ];
}
