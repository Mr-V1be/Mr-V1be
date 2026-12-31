import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { group, path, rect } from "../../kit/shapes.js";
import type { Key } from "../../kit/timeline.js";
import { PENCIL, REST, type Route } from "./route.js";
import { ACT_SECONDS, playInAct } from "./story.js";

/** Lies along +x with its tip at 0, 0. */
const PART = { lead: 3.6, cone: 11, ferrule: 5, rubber: 5 } as const;
const COLOR = {
  lead: PALETTE.cream,
  wood: "#E9B87A",
  body: PALETTE.orange,
  shade: "#D9661C",
  ferrule: PALETTE.metal,
  rubber: PALETTE.red,
} as const;

function drawShape(): string {
  const { length, thick } = PENCIL;
  const { lead, cone, ferrule, rubber } = PART;
  const half = thick / 2;
  const wide = (x: number) => (half * x) / cone;
  const body = length - cone - ferrule - rubber;
  return group([
    path(`M0 0L${cone} ${-half}V${half}z`, COLOR.wood),
    path(`M0 0L${lead} ${-wide(lead)}V${wide(lead)}z`, COLOR.lead),
    rect(cone, -half, body, thick, COLOR.body),
    rect(cone, -half, body, thick / 3, COLOR.shade),
    rect(cone + body, -half, ferrule, thick, COLOR.ferrule),
    path(`M${length - rubber} ${-half}h${rubber - 2}q2 0 2 2v${thick - 4}q0 2-2 2h${2 - rubber}z`, COLOR.rubber),
  ]);
}

/** Goes along one route in every act and rests on the ledge in between. */
export function drawPencil(context: SceneContext, routes: readonly Route[]): string {
  const keys = routes.flatMap((route, act) =>
    route.keys.map(([second, ...state]): Key => [act * ACT_SECONDS + second, ...state]),
  );
  const move = playInAct(context, 0, keys, "linear");
  return group([drawShape()], {
    class: move,
    style: "transform-box:view-box;transform-origin:0 0",
    transform: `translate(${REST.x} ${REST.y}) rotate(${REST.lean})`,
  });
}
