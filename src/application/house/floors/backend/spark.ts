import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, group } from "../../kit/shapes.js";
import type { Span } from "../../kit/timeline.js";
import type { Route } from "./route.js";
import { travel } from "./story.js";

const CORE = 3.2;
const HALO = { radius: 7, opacity: 0.35 } as const;

/** A light that runs along a cable. */
export interface Signal {
  readonly route: Route;
  readonly color: string;
  readonly span: Span;
  /** Distance over which the light appears and disappears, where nothing covers the ends of the route. */
  readonly fade?: number;
}

/** A white core like the pulses of the shaft, with the color of the line around it. */
export function drawSpark(context: SceneContext, { route, color, span, fade }: Signal): string {
  return group([circle(0, 0, HALO.radius, color, { opacity: HALO.opacity }), circle(0, 0, CORE, PALETTE.white)], {
    opacity: 0,
    class: travel(context, route, span, fade),
  });
}
