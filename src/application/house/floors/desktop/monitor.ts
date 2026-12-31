import { clipped } from "../../kit/clip.js";
import type { SceneContext } from "../../kit/scene.js";
import { box, group, path, rect } from "../../kit/shapes.js";
import { HIDDEN, SHOWN } from "../../kit/states.js";
import type { Rect } from "../../layout.js";
import { GEAR, UI, WALLPAPER } from "./palette.js";
import { POPPED, SHRUNK, STORY, storyOf } from "./story.js";
import { WINDOW_HEIGHT, drawSyncWindow } from "./sync-window.js";
import { drawAppIcon } from "./window-parts.js";

const BEZEL = 5;
const NECK = { width: 22, collar: 34 } as const;
const FOOT = { width: 76, height: 5 } as const;

export const MONITOR_HEIGHT = WINDOW_HEIGHT + BEZEL * 2;

/** The main thing of the room. `bottom` is the surface the foot stands on. */
export function drawMonitor(context: SceneContext, frame: Rect, bottom: number): string {
  const screen: Rect = {
    x: frame.x + BEZEL,
    y: frame.y + BEZEL,
    width: frame.width - BEZEL * 2,
    height: frame.height - BEZEL * 2,
  };
  const center = frame.x + frame.width / 2;
  const chin = frame.y + frame.height;
  const foot = bottom - FOOT.height;
  return group([
    rect(center - NECK.width / 2, chin - 4, NECK.width, foot - chin + 5, GEAR.metal),
    rect(center + NECK.width / 2 - 6, chin - 4, 6, foot - chin + 5, GEAR.side),
    path(
      `M${center - FOOT.width / 2} ${bottom}v-1.4q0 ${1.4 - FOOT.height} 5 ${1.4 - FOOT.height}` +
        `h${FOOT.width - 10}q5 0 5 ${FOOT.height - 1.4}v1.4z`,
      GEAR.metal,
    ),
    rect(center - FOOT.width / 2, bottom - 1.4, FOOT.width, 1.4, GEAR.side),
    rect(center - NECK.collar / 2, chin - 3, NECK.collar, 6, GEAR.side, 2),
    box(frame, GEAR.body, 8),
    clipped(context, { ...screen, radius: 3 }, [drawDesktop(context, screen), drawSyncWindow(context, screen)]),
  ]);
}

const TASKBAR = { height: 13, icon: 7, step: 12 } as const;
const SPLASH = 34;

/**
 * Seen for half a second of the restart: wallpaper, taskbar and the application starting up. Its icons never shine
 * through the closing window.
 */
function drawDesktop({ motion }: SceneContext, screen: Rect): string {
  const { x, y, width, height } = screen;
  const center = x + width / 2;
  const bar = y + height - TASKBAR.height;
  const icons = [WALLPAPER.icon, UI.progress, WALLPAPER.icon, WALLPAPER.icon];
  const first = center - ((icons.length - 1) * TASKBAR.step) / 2 - TASKBAR.icon / 2;
  const duringRestart = (hidden: string, shown: string) =>
    storyOf(motion).change(hidden, [
      { ...STORY.splashAppears, css: shown },
      { ...STORY.splashLeaves, css: hidden },
    ]);
  const splash = duringRestart(SHRUNK, POPPED);
  const pinned = duringRestart(HIDDEN, SHOWN);
  return group([
    box(screen, WALLPAPER.sky),
    path(
      `M${x} ${bar}V${y + height * 0.62}q${width * 0.25} ${-height * 0.2} ${width * 0.5} 0t${width * 0.5} 0V${bar}Z`,
      WALLPAPER.far,
    ),
    path(
      `M${x} ${bar}V${y + height * 0.8}` +
        `q${width * 0.3} ${height * 0.1} ${width * 0.55} ${-height * 0.04}` +
        `t${width * 0.45} ${-height * 0.02}V${bar}Z`,
      WALLPAPER.near,
    ),
    rect(x, bar, width, TASKBAR.height, UI.side),
    group(
      icons.map((color, index) =>
        rect(
          first + index * TASKBAR.step,
          bar + (TASKBAR.height - TASKBAR.icon) / 2,
          TASKBAR.icon,
          TASKBAR.icon,
          color,
          2,
        ),
      ),
      { class: pinned, opacity: 0 },
    ),
    group([drawAppIcon(center - SPLASH / 2, y + (height - TASKBAR.height - SPLASH) / 2, SPLASH)], {
      class: splash,
      opacity: 0,
    }),
  ]);
}
