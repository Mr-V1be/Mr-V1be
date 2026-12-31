import type { SceneContext } from "../../kit/scene.js";
import type { TextStyle } from "../../../ports.js";

/** The smallest size that is still read when the page is open on a phone. */
export const WORDS = { role: "heading", size: 12 } as const satisfies TextStyle;
/** Height of a capital letter as a share of the size: lines are centred by their look. */
const CAPITAL = 0.72;

/** A line whose capitals are centred on `middle`. */
export function line(
  context: SceneContext,
  text: string,
  x: number,
  middle: number,
  fill: string,
  style: TextStyle = WORDS,
  anchor: "start" | "middle" | "end" = "start",
): string {
  return context.text(text, x, middle + (style.size * CAPITAL) / 2, style, fill, anchor);
}
