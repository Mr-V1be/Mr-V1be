import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, group, path } from "../../kit/shapes.js";
import { HIDDEN, fade, shift, zoom } from "../../kit/states.js";
import type { Point } from "../../layout.js";
import { ACT, changeInAct, playInAct } from "./story.js";

/** The arrow with its point at 0, 0. */
const ARROW = "M0 0V15.2L3.9 11.7L6.5 17.6L9.4 16.3L6.8 10.6H12z";
const RIPPLE = { radius: 9, seconds: 0.55, small: 0.2, opacity: 0.55 } as const;
const PRESS = { scale: 0.84, seconds: 0.12 } as const;

/** Comes from under the edge of the screen, presses once and stays until new paper covers it. */
export function drawCursor(context: SceneContext, act: number, from: Point, to: Point): string {
  const { click } = ACT;
  const arrives = { ...ACT.cursorComes, css: shift(to.x, to.y) };
  const come = changeInAct(context, act, shift(from.x, from.y), [arrives], ACT.siteAway);
  const pressed = { from: click - PRESS.seconds, to: click, css: zoom(PRESS.scale) };
  const press = changeInAct(context, act, zoom(1), [pressed], click + PRESS.seconds);
  const small = zoom(RIPPLE.small);
  const ripple = playInAct(
    context,
    act,
    [
      [click, `${HIDDEN};${small}`],
      [click + 0.01, `${fade(RIPPLE.opacity)};${small}`],
      [click + RIPPLE.seconds, `${HIDDEN};${zoom(1)}`],
    ],
    "ease-out",
  );
  return group([
    circle(to.x, to.y, RIPPLE.radius, "none", { stroke: PALETTE.ink, "stroke-width": 1.8, opacity: 0, class: ripple }),
    group(
      [
        path(ARROW, PALETTE.ink, {
          stroke: PALETTE.white,
          "stroke-width": 1.4,
          "stroke-linejoin": "round",
          class: press,
          style: "transform-origin:0 0",
        }),
      ],
      {
        class: come,
        transform: `translate(${from.x} ${from.y})`,
      },
    ),
  ]);
}
