import { group, rect } from "../../kit/shapes.js";
import { SCENE } from "../../layout.js";
import { GEAR, WOOD } from "./palette.js";

export const DESK = { left: 0, right: SCENE.width, top: 196, thickness: 8 } as const;
export const UNDERSIDE = DESK.top + DESK.thickness;
const LEG = { width: 9, inset: 16 } as const;
const TRAY = { inset: 100, drop: 3, height: 5, hanger: { inset: 14, width: 6 } } as const;
/** The axis of the right leg; the lamp stands on it. */
export const LEG_AXIS = DESK.right - LEG.inset - LEG.width / 2;
/** Where the cord leaves the tray. */
export const TRAY_END = { x: DESK.right - TRAY.inset, y: UNDERSIDE + TRAY.drop + TRAY.height / 2 } as const;

/** Everything that needs power goes into the tray under the top. */
export function drawDesk(): string {
  const width = DESK.right - DESK.left;
  const legs = [DESK.left + LEG.inset, DESK.right - LEG.inset - LEG.width];
  const tray = { x: DESK.left + TRAY.inset, width: width - TRAY.inset * 2 };
  const { hanger } = TRAY;
  return group([
    ...legs.flatMap((x) => [
      rect(x, UNDERSIDE, LEG.width, SCENE.height - UNDERSIDE, WOOD.leg),
      rect(x - 1, SCENE.height - 3, LEG.width + 2, 3, GEAR.body, 1),
    ]),
    ...[tray.x + hanger.inset, tray.x + tray.width - hanger.inset - hanger.width].map((x) =>
      rect(x, UNDERSIDE - 1, hanger.width, 5, GEAR.side),
    ),
    rect(tray.x, UNDERSIDE + TRAY.drop, tray.width, TRAY.height, GEAR.metal, 2),
    rect(DESK.left, DESK.top, width, DESK.thickness, WOOD.edge, 1.2),
    rect(DESK.left, DESK.top, width, 3.6, WOOD.top, 1.2),
  ]);
}
