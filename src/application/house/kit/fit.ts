import type { TextStyle } from "../../ports.js";
import type { SceneContext } from "./scene.js";

/** A text that is too long would be cut or lie over its neighbour in a green build, so the build stops and names it. */
export function assertFits(
  context: Pick<SceneContext, "measure" | "layout">,
  text: string,
  style: TextStyle,
  room: number,
): void {
  assertWidth(context, text, context.measure(text, style), room);
}

/** The same for a text that the caller has measured: by its drawn letters, or together with what stands beside it. */
export function assertWidth({ layout }: Pick<SceneContext, "layout">, text: string, width: number, room: number): void {
  if (width <= room) return;
  const measured = `${width.toFixed(1)} of ${room.toFixed(1)}`;
  throw new Error(`"${text}" is too long for the ${layout} layout: ${measured}. Shorten it in profile.yaml`);
}
