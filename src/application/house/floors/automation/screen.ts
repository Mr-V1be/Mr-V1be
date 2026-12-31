import { clipped } from "../../kit/clip.js";
import { check } from "../../kit/marks.js";
import type { SceneContext } from "../../kit/scene.js";
import { box, group, rect, stroke } from "../../kit/shapes.js";
import { HIDDEN, SHOWN, shift } from "../../kit/states.js";
import type { Rect } from "../../layout.js";
import { INCOMING } from "./papers.js";
import { COLOR } from "./plan.js";
import { EASE, EVENT, STEP, storyOf } from "./story.js";
import { ARRIVAL, inPosition } from "./traffic.js";

const PAD = 9;
const WORD = { text: "AI", capital: 0.728, style: { role: "display", size: 39, letterSpacing: -0.02 } } as const;
/** The frame where the recognised thing appears, as in a camera. */
const FINDER = { width: 38, height: 32, corner: 6.5, scale: 0.56 } as const;
const BAR = { height: 6, still: 0.62 } as const;

function finder(x: number, y: number): string {
  const { width: w, height: h, corner: c } = FINDER;
  return stroke(
    `M${x} ${y + c}V${y}h${c}M${x + w - c} ${y}h${c}v${c}M${x + w} ${y + h - c}v${c}h${-c}` +
      `M${x + c} ${y + h}h${-c}v${-c}`,
    COLOR.green,
    1.8,
    { opacity: 0.55 },
  );
}

/** The machine shows what it sees, reads it to the end of the line and says that the document is ready. */
export function drawScreen(context: SceneContext, area: Rect): readonly string[] {
  const bar: Rect = {
    x: area.x + PAD,
    y: area.y + area.height - PAD - BAR.height,
    width: area.width - PAD * 2,
    height: BAR.height,
  };
  const view = { x: bar.x + bar.width - FINDER.width, y: area.y + PAD } as const;
  const centre = { x: view.x + FINDER.width / 2, y: view.y + FINDER.height / 2 } as const;
  const story = storyOf(context);

  const inside = ARRIVAL.inside * STEP;
  const seen = INCOMING.map((paper, index) => {
    const loop = storyOf(context, INCOMING.length).change(
      HIDDEN,
      [
        { from: inside + EVENT.recognise.from, to: inside + EVENT.recognise.to, css: SHOWN },
        { from: inside + EVENT.ready.from, to: inside + EVENT.ready.to, css: HIDDEN },
      ],
      { start: index * STEP },
    );
    const pose = `translate(${centre.x} ${centre.y + (paper.height * FINDER.scale) / 2}) scale(${FINDER.scale})`;
    return group([group(paper.parts, { transform: pose })], {
      class: loop,
      opacity: inPosition(index) === ARRIVAL.inside ? undefined : 0,
    });
  });

  const ready = story.change(SHOWN, [
    { ...EVENT.clear, css: HIDDEN },
    { ...EVENT.answer, css: SHOWN },
  ]);
  const full = `${shift(0)};${SHOWN}`;
  const progress = story.play([
    [EVENT.clear.from, full],
    [EVENT.clear.to, `${shift(0)};${HIDDEN}`, EASE.jump],
    [EVENT.read.from, `${shift(-bar.width)};${SHOWN}`, EASE.soft],
    [EVENT.read.to, full],
  ]);

  return [
    rect(area.x - 4, area.y - 4, area.width + 8, area.height + 8, COLOR.recess, 8),
    box(area, COLOR.screen, 5),
    context.text(WORD.text, area.x + PAD - 1, centre.y + (WORD.style.size * WORD.capital) / 2, WORD.style, COLOR.green),
    finder(view.x, view.y),
    ...seen,
    group([check(centre.x, centre.y, 8.4, COLOR.green, 4.6)], { class: ready, opacity: 0 }),
    box(bar, COLOR.screenDim, BAR.height / 2),
    clipped(context, { ...bar, radius: BAR.height / 2 }, [
      box(bar, COLOR.green, BAR.height / 2, {
        class: progress,
        transform: `translate(${-bar.width * (1 - BAR.still)} 0)`,
      }),
    ]),
  ];
}
