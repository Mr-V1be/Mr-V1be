import { slidingWindow } from "../../kit/clip.js";
import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, rect, stroke } from "../../kit/shapes.js";
import { shift } from "../../kit/states.js";
import type { LayoutName } from "../../layout.js";
import { SCREEN } from "./frame.js";
import { ACT, changeEveryAct } from "./story.js";

const HANDLE = { fill: PALETTE.orange, ink: PALETTE.onOrange, radius: 13, line: 3 } as const;
/**
 * Where the handle stands in the still picture: between the cards and the columns of the first site, so no text is cut.
 */
const REST: Readonly<Record<LayoutName, number>> = { desktop: 148, phone: 132 };

/**
 * The handle goes right and lays new paper over the last site, then goes back and leaves the finished site behind it.
 */
export function drawCurtain(context: SceneContext, paper: readonly string[]): string {
  const { width, height } = SCREEN;
  const cut = REST[context.layout];
  const middle = height / 2;
  const slide = (sign: 1 | -1) => {
    const closed = shift((width + HANDLE.radius + 2 - cut) * sign);
    const open = shift((-HANDLE.radius - 2 - cut) * sign);
    return changeEveryAct(context, open, [
      { ...ACT.curtainCloses, css: closed },
      { ...ACT.curtainOpens, css: open },
    ]);
  };
  const edge = [
    rect(cut - HANDLE.line / 2, -1, HANDLE.line, height + 2, HANDLE.fill),
    circle(cut, middle, HANDLE.radius, HANDLE.fill),
    stroke(`M${cut - 3.2} ${middle - 5}l-5 5l5 5M${cut + 3.2} ${middle - 5}l5 5l-5 5`, HANDLE.ink, 2.4),
  ];
  const outline = { x: cut - width * 2, y: -1, width: width * 2, height: height + 2 };
  return slidingWindow(context, { outline, slide, edge }, paper);
}
