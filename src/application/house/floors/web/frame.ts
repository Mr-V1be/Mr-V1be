import { SCENE, type Rect } from "../../layout.js";

/** The window stands on a stand, so its middle is the axis of everything on this floor. */
export const AXIS = SCENE.width / 2;
export const WINDOW = { x: 0, y: 8, width: SCENE.width, bar: 20, edge: 5, chin: 8, radius: 10 } as const;
/** 382 × 180: the finished screens are composed for this size, three of their CSS pixels in one unit. */
export const SCREEN: Rect = {
  x: WINDOW.edge,
  y: WINDOW.y + WINDOW.bar,
  width: WINDOW.width - WINDOW.edge * 2,
  height: 180,
};
export const WINDOW_BOTTOM = SCREEN.y + SCREEN.height + WINDOW.chin;
