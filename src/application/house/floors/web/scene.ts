import { clipped } from "../../kit/clip.js";
import { PALETTE } from "../../kit/palette.js";
import type { FloorScene, Outlet, SceneContext } from "../../kit/scene.js";
import { group } from "../../kit/shapes.js";
import { HIDDEN, SHOWN } from "../../kit/states.js";
import { becomes } from "../../kit/timeline.js";
import type { LayoutName } from "../../layout.js";
import { drawCable } from "./cable.js";
import { compactConfigurator, wideConfigurator } from "./configurator/configurator.js";
import { drawCurtain } from "./curtain.js";
import { compactDashboard } from "./dashboard/compact.js";
import { wideDashboard } from "./dashboard/wide.js";
import { drawPaper, drawSweeps, type TimedSweep } from "./draft.js";
import { SCREEN } from "./frame.js";
import { drawMarks } from "./ink.js";
import { drawPencil } from "./pencil.js";
import { planRoute } from "./route.js";
import { drawLedge, drawStand } from "./stand.js";
import { ACT, changeInAct, untilSecond } from "./story.js";
import { drawBacking, drawWindow } from "./window.js";
import type { Work } from "./work.js";

/** One act each, in this order. The first one is the still picture. A phone gets its own pages with larger words. */
const WORKS: Readonly<Record<LayoutName, readonly Work[]>> = {
  desktop: [wideDashboard, wideConfigurator],
  phone: [compactDashboard, compactConfigurator],
};
/** The screen reaches this far under the frame, so no edge of it is ever seen. */
const OVERLAP = 1;

/** Works lie on each other; a later one shows only during its own act and is swapped while paper covers the screen. */
function drawSite(context: SceneContext, work: Work, act: number): string {
  const site = work.site(context, act);
  if (act === 0) return group(site);
  const show = changeInAct(context, act, HIDDEN, [becomes(SHOWN, ACT.siteComes)], ACT.siteAway);
  return group(site, { class: show, opacity: 0 });
}

/** The blueprint of one work: the printed part comes with the sheet, the pencil adds the rest. */
function drawDraft(context: SceneContext, { printed }: Work, act: number, sweeps: readonly TimedSweep[]): string {
  return group([...drawMarks(printed), ...drawSweeps(context, act, sweeps)], {
    class: untilSecond(context, act, ACT.paperAway),
    opacity: act === 0 ? 1 : 0,
  });
}

/** The pencil finishes a blueprint, the handle turns it into the site, the cursor uses it, and the next work begins. */
function draw(context: SceneContext, outlet: Outlet): readonly string[] {
  const works = WORKS[context.layout];
  const routes = works.map(({ sweeps }) => planRoute(sweeps));
  const paper = [drawPaper(), ...works.map((work, act) => drawDraft(context, work, act, routes[act]?.sweeps ?? []))];
  const screen = {
    x: -OVERLAP,
    y: -OVERLAP,
    width: SCREEN.width + OVERLAP * 2,
    height: SCREEN.height + OVERLAP * 2,
  };
  return [
    ...drawStand(),
    ...drawCable(outlet),
    drawBacking(),
    group(
      [
        clipped(context, screen, [
          ...works.map((work, act) => drawSite(context, work, act)),
          drawCurtain(context, paper),
        ]),
      ],
      { transform: `translate(${SCREEN.x} ${SCREEN.y})` },
    ),
    ...drawWindow(),
    ...drawLedge(),
    drawPencil(context, routes),
  ];
}

export const web: FloorScene = {
  images: Object.values(WORKS).flatMap((works) => works.flatMap((work) => work.images)),
  palette: { wall: "#1F3E78", floor: "#142A54", title: PALETTE.cream, line: PALETTE.cream },
  draw,
};
