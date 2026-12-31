import type { FloorScene, Outlet, SceneContext } from "../../kit/scene.js";
import { rect } from "../../kit/shapes.js";
import type { Rect } from "../../layout.js";
import { drawCable } from "./cable.js";
import { DESK, drawDesk } from "./desk.js";
import { drawLamp, drawLight, drawPool } from "./lamp.js";
import { drawLaptop, laptopStart, type LaptopPlace } from "./laptop.js";
import { MONITOR_HEIGHT, drawMonitor } from "./monitor.js";
import { drawMug } from "./mug.js";
import { WALL } from "./palette.js";

const MONITOR: Rect = { x: 8, y: 17, width: 214, height: MONITOR_HEIGHT };
const LAPTOP: LaptopPlace = { center: 307, bottom: DESK.top, lid: { width: 96, height: 68 } };
const BASEBOARD = 6;
/** Half of what the handle of the mug sticks out: the mug stands in the middle of its gap together with the handle. */
const HANDLE_SHIFT = 2.5;

function draw(context: SceneContext, outlet: Outlet): readonly string[] {
  const night = context.theme === "dark";
  const gapCenter = (MONITOR.x + MONITOR.width + laptopStart(LAPTOP)) / 2;
  return [
    ...(night ? [drawLight(LAPTOP.center)] : []),
    drawCable(outlet),
    drawDesk(),
    ...(night ? [drawPool(LAPTOP.center)] : []),
    drawMonitor(context, MONITOR, DESK.top),
    drawLamp(LAPTOP.center, night),
    drawLaptop(context, LAPTOP),
    drawMug(context.motion, gapCenter - HANDLE_SHIFT),
  ];
}

export const desktop: FloorScene = {
  images: [],
  palette: { wall: WALL.base, floor: WALL.floor, title: "#1A2130", line: "#1A2130" },
  backdrop: ({ geometry }, room) => {
    const height = BASEBOARD * geometry.scene.scale;
    return [rect(room.x, room.y + room.height - geometry.room.floor - height, room.width, height, WALL.baseboard)];
  },
  draw,
};
