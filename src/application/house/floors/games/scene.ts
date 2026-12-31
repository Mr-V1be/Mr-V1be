import { clipped } from "../../kit/clip.js";
import { PALETTE } from "../../kit/palette.js";
import type { FloorScene, Outlet, SceneContext } from "../../kit/scene.js";
import { group } from "../../kit/shapes.js";
import { SCENE } from "../../layout.js";
import { BEZEL, drawBoxes, drawCabinet, drawMonitor } from "./cabinet.js";
import { drawCord, drawFeed } from "./cables.js";
import { drawComputer } from "./computer.js";
import { drawFarm } from "./farm.js";
import { drawGamepad } from "./gamepad.js";
import { FILES } from "./pictures.js";
import { SCREEN } from "./story.js";
import { drawTown } from "./town.js";

const SCREEN_TOP = 18;
/** The monitors stand a little inside the edges of the table, so the cable to the socket on the wall is seen. */
const ASIDE = 5;
const SCREENS = { left: ASIDE + BEZEL, right: SCENE.width - ASIDE - BEZEL - SCREEN.width } as const;

/** Two equal monitors: on the left a game grows from a sketch to the release, on the right a finished one is played. */
function draw(context: SceneContext, outlet: Outlet): readonly string[] {
  const monitor = (x: number, content: readonly string[]): string =>
    group([drawMonitor(SCREEN.width, SCREEN.height, SCREEN_TOP), clipped(context, { ...SCREEN, radius: 3 }, content)], {
      transform: `translate(${x} ${SCREEN_TOP})`,
    });
  return [
    ...drawCabinet(context),
    drawComputer(context),
    ...drawCord(),
    drawBoxes(),
    drawGamepad(context),
    ...drawFeed(outlet, SCREENS.right + SCREEN.width),
    monitor(SCREENS.left, drawFarm(context)),
    monitor(SCREENS.right, drawTown(context)),
  ];
}

export const games: FloorScene = {
  images: FILES,
  palette: { wall: "#40277F", floor: "#2A1959", title: PALETTE.cream, line: PALETTE.cream },
  draw,
};
