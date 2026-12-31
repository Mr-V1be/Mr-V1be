import { PALETTE } from "../../kit/palette.js";
import type { FloorScene, Outlet, SceneContext } from "../../kit/scene.js";
import { ARCHIVE_LEFT, drawArchiveBack, drawArchiveFront } from "./archive.js";
import { drawBelt } from "./belt.js";
import { drawFeed } from "./feed.js";
import { drawInlet } from "./inlet.js";
import { drawMachine } from "./machine.js";
import { drawTraffic } from "./traffic.js";

/**
 * Letters, tables, chats and scans fall on the belt, the machine reads them, and one tidy document after another goes
 * to the archive.
 */
function draw(context: SceneContext, outlet: Outlet): readonly string[] {
  return [
    drawInlet(),
    drawFeed(outlet),
    drawArchiveBack(),
    ...drawBelt(context, ARCHIVE_LEFT),
    ...drawTraffic(context),
    ...drawMachine(context),
    drawArchiveFront(context),
  ];
}

export const automation: FloorScene = {
  images: [],
  palette: { wall: "#B5501F", floor: "#803611", title: PALETTE.cream, line: PALETTE.cream },
  draw,
};
