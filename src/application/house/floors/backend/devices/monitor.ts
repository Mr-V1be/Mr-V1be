import { clipped } from "../../../kit/clip.js";
import { PALETTE } from "../../../kit/palette.js";
import type { SceneContext } from "../../../kit/scene.js";
import { box, group, path, rect, stroke } from "../../../kit/shapes.js";
import { shift } from "../../../kit/states.js";
import type { Rect } from "../../../layout.js";
import { COLUMN, columnX, RACK_TOP } from "../grid.js";
import { LIGHT, TONE } from "../palette.js";
import { CALM } from "../story.js";

const FRAME: Rect = { x: columnX("backup"), y: RACK_TOP, width: COLUMN.width, height: 43 };
const EDGE = 4;
const SCREEN: Rect = {
  x: FRAME.x + EDGE,
  y: FRAME.y + EDGE,
  width: FRAME.width - EDGE * 2,
  height: FRAME.height - EDGE * 2,
};
/** Depths of the chart under its upper edge. */
const WAVE = [13, 9, 11, 5, 8, 3, 7, 12, 10, 14] as const;
const CHART_TOP = SCREEN.y + 13;

/** One screen of the chart; its end meets its own start, so the copy that follows joins without a step. */
function wave(from: number): string {
  const step = SCREEN.width / WAVE.length;
  return WAVE.map((_, index) => {
    const x = from + index * step;
    const [now = 0, next = 0] = [WAVE[index], WAVE[(index + 1) % WAVE.length]];
    const bend = x + step / 2;
    return `C${bend} ${CHART_TOP + now} ${bend} ${CHART_TOP + next} ${x + step} ${CHART_TOP + next}`;
  }).join("");
}

/** The screen hangs on two rods of the cable tray; the chart runs without a stop. */
export function drawMonitor(context: SceneContext): readonly string[] {
  const light = LIGHT[context.theme];
  const line = `M${SCREEN.x} ${CHART_TOP + WAVE[0]}${wave(SCREEN.x)}${wave(SCREEN.x + SCREEN.width)}`;
  const run = context.motion.loop({ 0: shift(0), 100: shift(-SCREEN.width) }, { seconds: CALM * 2, easing: "linear" });
  return [
    box(FRAME, PALETTE.ink, 5),
    box(SCREEN, light.screen, 2),
    clipped(context, { ...SCREEN, radius: 2 }, [
      group(
        [
          path(`${line}V${SCREEN.y + SCREEN.height}H${SCREEN.x}Z`, PALETTE.green, { opacity: light.chart }),
          stroke(line, PALETTE.green, 2),
        ],
        { class: run },
      ),
    ]),
    rect(SCREEN.x + 5, SCREEN.y + 5, 20, 3, PALETTE.metal, 1.5),
    rect(SCREEN.x + 28, SCREEN.y + 5, 12, 3, TONE.mark, 1.5),
  ];
}
