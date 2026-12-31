import { type Layout, sceneOrigin } from "../layout.js";
import { group } from "./shapes.js";

/** Puts a drawing made in the space of `SCENE` on the image of its floor. */
export function inSceneSpace(layout: Layout, children: readonly string[]): string {
  const { x, y } = sceneOrigin(layout);
  return group(children, { transform: `translate(${x} ${y}) scale(${layout.scene.scale})` });
}
