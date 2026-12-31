import { CABLE_WIDTH, drawPlug } from "../../kit/plug.js";
import type { Outlet } from "../../kit/scene.js";
import { FLAT_ENDS, rect, stroke } from "../../kit/shapes.js";
import { drawPassage, SHELF } from "./cabinet.js";
import { PORT } from "./computer.js";
import { PAD_EDGES } from "./gamepad.js";
import { WOOD } from "./palette.js";

const CORD = { color: "#B9A5E6", width: 2.6, bend: 6 } as const;
/** The cable of the pad comes out of its upper edge through a sleeve. */
const SLEEVE = { width: 6.8, height: 5 } as const;

/** From the socket of the computer through the board and over the pad: straight lines and equal bends. */
export function drawCord(): string[] {
  const { bend } = CORD;
  const plug = PAD_EDGES.top - SLEEVE.height;
  const top = plug - bend;
  const rise = (SHELF.board(1) + PAD_EDGES.x - PAD_EDGES.side) / 2;
  const arc = (sweep: 0 | 1, x: number, y: number): string => `a${bend} ${bend} 0 0 ${sweep} ${x} ${y}`;
  const way =
    `M${PORT.x} ${PORT.y}H${rise - bend}${arc(0, bend, -bend)}` +
    `V${top + bend}${arc(1, bend, -bend)}H${PAD_EDGES.x - bend}${arc(1, bend, bend)}v1`;
  return [
    stroke(way, CORD.color, CORD.width),
    ...drawPassage(PORT.y),
    rect(PORT.x - 4.5, PORT.y - 3.2, 12, 6.4, WOOD.top, 1.6),
    rect(PAD_EDGES.x - SLEEVE.width / 2, plug, SLEEVE.width, SLEEVE.height + 1, WOOD.top, 1.6),
  ];
}

/**
 * One cable from behind the monitor into the socket of the floor. A phone has no socket in the room: there it goes into
 * the wall.
 */
export function drawFeed(outlet: Outlet, from: number): readonly string[] {
  const plug = drawPlug(outlet);
  const end = outlet.socket ? plug.middle : outlet.x;
  return [
    stroke(`M${from} ${outlet.y}H${end}`, outlet.pipe.tube, CABLE_WIDTH, FLAT_ENDS),
    ...(outlet.socket ? plug.parts : []),
  ];
}
