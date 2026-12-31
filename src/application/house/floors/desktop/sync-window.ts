import type { SceneContext } from "../../kit/scene.js";
import { box, circle, group, rect, stroke } from "../../kit/shapes.js";
import { HIDDEN, SHOWN, pose } from "../../kit/states.js";
import type { Rect } from "../../layout.js";
import { UI } from "./palette.js";
import { drawStatusBar } from "./status-bar.js";
import { STORY, storyOf } from "./story.js";
import { LIST_HEIGHT, drawTransferList } from "./transfer-list.js";
import { PAD, drawAppIcon } from "./window-parts.js";

const TITLE_BAR = 15;
const STATUS_BAR = 19;
const SIDEBAR = 46;
/** Size of the window at the moment it disappears and appears again. */
const FOLDED = 0.9;

export const WINDOW_HEIGHT = TITLE_BAR + LIST_HEIGHT + STATUS_BAR;

/** The window of a file synchronisation app that fills the monitor. After an update it closes and opens again. */
export function drawSyncWindow(context: SceneContext, screen: Rect): string {
  const list: Rect = {
    x: screen.x + SIDEBAR,
    y: screen.y + TITLE_BAR,
    width: screen.width - SIDEBAR,
    height: LIST_HEIGHT,
  };
  const center = { x: screen.x + screen.width / 2, y: screen.y + screen.height / 2 };
  // The list inside is taller than the window, so the point it folds to is given in the coordinates of the scene.
  const folded = `${HIDDEN};${pose({ x: center.x * (1 - FOLDED), y: center.y * (1 - FOLDED), scale: FOLDED })}`;
  const open = `${SHOWN};${pose({ scale: 1 })}`;
  const restart = storyOf(context.motion).change(open, [
    { ...STORY.windowCloses, css: folded },
    { ...STORY.windowOpens, css: open },
  ]);
  return group(
    [
      box(screen, UI.main, 3),
      drawTitleBar(screen),
      drawSidebar(screen),
      drawTransferList(context, list),
      drawStatusBar(context, { x: screen.x, y: list.y + list.height, width: screen.width, height: STATUS_BAR }),
    ],
    { class: restart, style: "transform-box:view-box;transform-origin:0 0" },
  );
}

/** Buttons of the window stand on the right here and on the left on the laptop: two systems, one app. */
function drawTitleBar({ x, y, width }: Rect): string {
  const middle = y + TITLE_BAR / 2;
  const button = (index: number) => x + width - 11 - index * 13;
  const search = { x: x + SIDEBAR + PAD, width: 72 };
  return group([
    rect(x, y, width, TITLE_BAR, UI.title),
    drawAppIcon(x + PAD, middle - 4.5),
    rect(x + PAD + 13, middle - 1.6, 20, 3.2, UI.text, 1.6),
    rect(search.x, middle - 4, search.width, 8, UI.field, 4),
    circle(search.x + 6, middle - 0.4, 1.7, "none", { stroke: UI.quiet, "stroke-width": 1 }),
    stroke(`M${search.x + 7.3} ${middle + 0.9}l1.3 1.3`, UI.quiet, 1),
    rect(search.x + 12, middle - 1.2, 26, 2.4, UI.faint, 1.2),
    stroke(
      `M${button(2) - 2.8} ${middle}h5.6M${button(0) - 2.6} ${middle - 2.6}l5.2 5.2m0 -5.2l-5.2 5.2`,
      UI.text,
      1.2,
    ),
    rect(button(1) - 2.6, middle - 2.6, 5.2, 5.2, "none", 0.8, { stroke: UI.text, "stroke-width": 1.2 }),
  ]);
}

/** Icons are lines around their own center: files, recent, starred, bin. */
const SECTIONS = [
  { icon: "M-3.5 2.8V-2.2H-1L0 -1H3.5V2.8Z", line: 17 },
  { icon: "M3.3 0A3.3 3.3 0 1 1 -3.3 0A3.3 3.3 0 1 1 3.3 0ZM0 -1.7V0.2L1.3 1", line: 13 },
  { icon: "M0 -3.4L1.1 -1.1L3.5 -0.8L1.7 0.8L2.2 3.2L0 2L-2.2 3.2L-1.7 0.8L-3.5 -0.8L-1.1 -1.1Z", line: 19 },
  { icon: "M-3.2 -2.2H3.2M-1.1 -2.2V-3.3H1.1V-2.2M-2.4 -2.2L-2 3.3H2L2.4 -2.2", line: 11 },
] as const;
const SECTION_STEP = 14;

function drawSidebar(screen: Rect): string {
  const top = screen.y + TITLE_BAR;
  const storage = { x: screen.x + PAD, y: top + LIST_HEIGHT - 16, width: SIDEBAR - PAD * 2 };
  return group([
    rect(screen.x, top, SIDEBAR, LIST_HEIGHT, UI.side),
    rect(screen.x + 4, top + 4, SIDEBAR - 8, 13, UI.selected, 3),
    ...SECTIONS.flatMap(({ icon, line }, index) => {
      const middle = top + 10.5 + index * SECTION_STEP;
      const ink = index === 0 ? UI.text : UI.quiet;
      return [
        stroke(icon, ink, 1.1, { transform: `translate(${screen.x + PAD + 4.5} ${middle})` }),
        rect(screen.x + PAD + 12, middle - 1.4, line, 2.8, ink, 1.4),
      ];
    }),
    rect(storage.x, storage.y, 16, 2.4, UI.faint, 1.2),
    rect(storage.x, storage.y + 6, storage.width, 3, UI.track, 1.5),
    rect(storage.x, storage.y + 6, storage.width * 0.58, 3, UI.quiet, 1.5),
  ]);
}
