import type { FloorScene } from "../../kit/scene.js";
import { drawBackup } from "./devices/backup.js";
import { drawCat } from "./cat.js";
import { drawCompute } from "./devices/compute.js";
import { columnX, LOW_FIRST_UNIT, rackTop } from "./grid.js";
import { drawMonitor } from "./devices/monitor.js";
import { drawNetwork } from "./devices/network.js";
import { TONE } from "./palette.js";
import { drawStorage } from "./devices/storage.js";
import { drawWall } from "./wall/wall.js";

const CAT = { x: 11, scale: 0.95 } as const;

/** The basement: requests come in from the house, the racks work, the answers leave through the shaft. */
export const backend: FloorScene = {
  images: [],
  basement: true,
  palette: { wall: TONE.wall, floor: TONE.floor, title: TONE.text, line: TONE.text },
  backdrop: drawWall,
  draw: (context) => [
    ...drawMonitor(context),
    ...drawBackup(context),
    drawCat(context, columnX("backup") + CAT.x, rackTop(LOW_FIRST_UNIT), CAT.scale),
    ...drawStorage(context),
    ...drawCompute(context),
    ...drawNetwork(context),
  ],
};
