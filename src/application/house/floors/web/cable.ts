import { CABLE_WIDTH, drawPlug } from "../../kit/plug.js";
import type { Outlet } from "../../kit/scene.js";
import { FLAT_ENDS, rect, solid, stroke } from "../../kit/shapes.js";
import { WINDOW } from "./frame.js";
import { BRACE_LINE, RIGHT_LEG, STEEL } from "./stand.js";

const TURN = 8;
const CLAMP = { width: 7, height: 4, side: 1.4 } as const;
const GLAND = { width: 4, height: 7 } as const;
/** Behind the window, near its right edge. */
const BEHIND_WINDOW = WINDOW.x + WINDOW.width - 12;

/** Comes from the socket on the wall, goes down along the window and into the leg of the stand. */
export function drawCable(outlet: Outlet): readonly string[] {
  const { x, y, socket, pipe } = outlet;
  // On a phone there is no room beside the window: the cable goes straight from behind it into the wall.
  if (!socket) return [stroke(`M${BEHIND_WINDOW} ${y}H${x}`, pipe.tube, CABLE_WIDTH, FLAT_ENDS)];
  const plug = drawPlug(outlet, "angled");
  const down = plug.middle;
  const clamp = { x: down - CLAMP.width / 2, y: (y + BRACE_LINE) / 2, width: CLAMP.width, height: CLAMP.height };
  const gland = { x: RIGHT_LEG, y: BRACE_LINE - GLAND.height / 2 };
  return [
    stroke(
      `M${down} ${y}V${BRACE_LINE - TURN}a${TURN} ${TURN} 0 0 1-${TURN} ${TURN}H${gland.x}`,
      pipe.tube,
      CABLE_WIDTH,
      FLAT_ENDS,
    ),
    rect(gland.x, gland.y, GLAND.width, GLAND.height, STEEL.face, 1),
    ...solid(clamp, STEEL, CLAMP.side, 1),
    ...plug.parts,
  ];
}
