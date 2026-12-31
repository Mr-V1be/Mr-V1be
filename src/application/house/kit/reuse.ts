import { el, type Attributes } from "../../svg-markup.js";
import type { SceneContext } from "./scene.js";

/**
 * Stores a drawing once and returns what shows it, as many times as needed. Letters are heavy, so it pays off from the
 * second time.
 */
export function reuse(context: SceneContext, markup: string): (more?: Attributes) => string {
  const id = context.id();
  context.define(el("g", { id }, [markup]));
  return (more = {}) => el("use", { href: `#${id}`, ...more });
}
