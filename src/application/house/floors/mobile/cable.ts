import { PALETTE } from "../../kit/palette.js";
import { CABLE_WIDTH, drawPlug } from "../../kit/plug.js";
import type { Outlet } from "../../kit/scene.js";
import { FLAT_ENDS, rect, solid, stroke } from "../../kit/shapes.js";
import { DOCK_COLORS, DOCK_TOP } from "./dock.js";

const CABLE = { x: 384.5, bend: 6 } as const;
const CLIP = {
  width: 9,
  height: 5,
  side: 1.5,
  spacing: 75,
  color: { face: PALETTE.metal, side: PALETTE.metalShade },
} as const;
const GLAND = { width: 8, height: 3.5 } as const;

/**
 * One cable from the dock up along the wall into the socket of the floor. A phone has no room for a socket: there it
 * goes through the wall.
 */
export function drawCable(outlet: Outlet): string[] {
  const plug = drawPlug(outlet);
  const end = outlet.socket ? plug.middle : outlet.x;
  const bottom = DOCK_TOP - GLAND.height;
  const straight = { from: outlet.y + CABLE.bend, to: bottom } as const;
  const clips = Math.max(1, Math.round((straight.to - straight.from) / CLIP.spacing) - 1);
  return [
    stroke(
      `M${CABLE.x} ${bottom}V${straight.from}a${CABLE.bend} ${CABLE.bend} 0 0 1 ${CABLE.bend} ${-CABLE.bend}H${end}`,
      outlet.pipe.tube,
      CABLE_WIDTH,
      FLAT_ENDS,
    ),
    ...Array.from({ length: clips }, (_, index) => {
      const y = straight.from + ((straight.to - straight.from) * (index + 1)) / (clips + 1) - CLIP.height / 2;
      return solid(
        { x: CABLE.x - CLIP.width / 2, y, width: CLIP.width, height: CLIP.height },
        CLIP.color,
        CLIP.side,
        1.5,
      );
    }).flat(),
    rect(CABLE.x - GLAND.width / 2, bottom, GLAND.width, GLAND.height + 1, DOCK_COLORS.shade, 1.5),
    ...(outlet.socket ? plug.parts : []),
  ];
}
