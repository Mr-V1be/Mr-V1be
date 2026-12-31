import type { SceneContext } from "../../kit/scene.js";
import type { Rect } from "../../layout.js";

export interface Sprite {
  readonly file: string;
  readonly box: Rect;
}

/**
 * Frames of the finished games. Every dot of the game is stored as a square of 2 × 2 pixels and takes one unit of the
 * scene, so its edges stay sharp at any density of the screen. `box` is the place on the game's own screen, in dots.
 */
const sprite = (file: string, x: number, y: number, width: number, height: number): Sprite => ({
  file: `games-${file}.webp`,
  box: { x, y, width, height },
});

export const FARM = {
  field: sprite("farm", 0, 0, 176, 128),
  early: sprite("farm-early", 0, 0, 176, 128),
  /** Everyone who moves: 13 frames, one under another. */
  actors: sprite("farm-actors", 15, 0, 153, 1482),
  plus: sprite("plus", 0, 0, 22, 9),
  prize: sprite("prize", 0, 0, 29, 9),
  coin: sprite("coin", 0, 0, 9, 9),
} as const;

export const TOWN = {
  street: sprite("town", 0, 0, 176, 128),
  house: sprite("town-house", 19, 51, 78, 69),
  fir: sprite("town-fir", 115, 6, 49, 116),
  deep: sprite("snow-deep", 0, 36, 176, 92),
  low: sprite("snow-low", 0, 84, 176, 44),
  shovelUp: sprite("shovel-up", 0, 0, 30, 27),
  shovelDown: sprite("shovel-down", 0, 0, 22, 33),
} as const;

export const FILES: readonly string[] = [...Object.values(FARM), ...Object.values(TOWN)].map(({ file }) => file);

export const drawSprite = (context: SceneContext, { file, box }: Sprite): string => context.picture(file, box);
