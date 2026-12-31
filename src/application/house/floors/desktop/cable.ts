import { PALETTE } from "../../kit/palette.js";
import { CABLE_WIDTH, drawPlug } from "../../kit/plug.js";
import type { Outlet } from "../../kit/scene.js";
import { FLAT_ENDS, group, solid, stroke } from "../../kit/shapes.js";
import { DESK, TRAY_END, UNDERSIDE } from "./desk.js";

const BEND = 8;
/** The cable climbs the wall here, between the lamp and the edge of the desk. */
const LANE = DESK.right - 6;
const CLIP = {
  length: 4,
  grip: 2,
  step: 46,
  side: 1.2,
  color: { face: PALETTE.metal, side: PALETTE.metalShade },
} as const;

/** One cord for the whole desk: from the tray along its underside, up the wall and into the socket of the floor. */
export function drawCable(outlet: Outlet): string {
  const plug = drawPlug(outlet);
  const end = outlet.socket ? plug.middle : outlet.x;
  const bottom = TRAY_END.y - BEND;
  const top = outlet.y + BEND;
  const way =
    `M${TRAY_END.x - 4} ${TRAY_END.y}H${LANE - BEND}` +
    `A${BEND} ${BEND} 0 0 0 ${LANE} ${bottom}V${top}` +
    `A${BEND} ${BEND} 0 0 1 ${LANE + BEND} ${outlet.y}H${end}`;
  const wallClips = Math.floor((DESK.top - top) / CLIP.step);
  return group([
    stroke(way, outlet.pipe.tube, CABLE_WIDTH, FLAT_ENDS),
    ...drawClip(
      TRAY_END.x + (LANE - TRAY_END.x) / 2 - 8,
      UNDERSIDE,
      CLIP.length,
      TRAY_END.y + CABLE_WIDTH / 2 + CLIP.grip - UNDERSIDE,
    ),
    ...Array.from({ length: wallClips }, (_, index) => {
      const y = top + ((DESK.top - top) * (index + 1)) / (wallClips + 1);
      const width = CABLE_WIDTH + CLIP.grip * 2;
      return drawClip(LANE - width / 2, y - CLIP.length / 2, width, CLIP.length);
    }).flat(),
    ...(outlet.socket ? plug.parts : []),
  ]);
}

const drawClip = (x: number, y: number, width: number, height: number) =>
  solid({ x, y, width, height }, CLIP.color, CLIP.side, CLIP.side);
