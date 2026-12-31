import type { Pipe, Theme, ThemeName } from "../../../domain/theme.js";
import type { TextStyle } from "../../ports.js";
import type { Layout, LayoutName, Point, Rect } from "../layout.js";
import type { Motion } from "./motion.js";

export interface SceneContext {
  /** `light` is day outside, `dark` is night. */
  readonly theme: ThemeName;
  /** Colors of the house shell in this theme. */
  readonly tokens: Theme;
  readonly layout: LayoutName;
  readonly geometry: Layout;
  readonly motion: Motion;
  /** Unique id for clip paths and gradients of this image. */
  id(): string;
  /** Registers a definition (gradient, clip path, symbol) and returns nothing: refer to it by its id. */
  define(markup: string): void;
  text(
    text: string,
    x: number,
    baseline: number,
    style: TextStyle,
    fill: string,
    anchor?: "start" | "middle" | "end",
  ): string;
  measure(text: string, style: TextStyle): number;
  /** A screenshot from the scene's `images`, cropped to the box from its top. */
  picture(path: string, box: Rect): string;
}

/**
 * What feeds a floor: its branch of the pipes, at the place where it comes into the room, in the space of the scene.
 */
export interface Outlet extends Point {
  /** The place is the mouth of a socket; without one it is the wall, which covers everything that goes further. */
  readonly socket: boolean;
  /** Everything plugged in here has the colors of this pipe. */
  readonly pipe: Pipe;
}

export interface FloorScene {
  /** Files from assets/scenes used by `picture`. */
  readonly images: readonly string[];
  readonly palette: { readonly wall: string; readonly floor: string; readonly title: string; readonly line: string };
  /** The pipes of the house start in this room, so it can only be the last one. */
  readonly basement?: true;
  /** Draws in the space of `SCENE`: 392 × 242, y = 242 is the floor. */
  draw(context: SceneContext, outlet: Outlet): readonly string[];
  /** Optional decoration of the bare wall behind the text and the scene, in the coordinates of the room. */
  backdrop?(context: SceneContext, room: Rect): readonly string[];
}
