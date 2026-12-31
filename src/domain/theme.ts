import { z } from "zod";

const Color = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

/** A light pipe of the shaft: the tube, its darker side and the light that runs inside. */
const Pipe = z.object({ tube: Color, shade: Color, light: Color });

/** A button: its face, its side and what is written on it. */
const Key = z.object({ face: Color, side: Color, ink: Color });

/** Colors of the house shell. Rooms keep their own palettes next to their scenes. */
const ThemeTokens = z.object({
  /** Walls, slabs and texts on the page background. */
  line: Color,
  /** The darker side of the walls and the cornice. */
  lineShade: Color,
  /** The lip of the frame around a room and around the shaft. */
  trim: Color,
  /** The seam between two plates of a slab; the cut between two images runs along it. */
  joint: Color,
  /** The panel of sky on a phone: there the picture has to read on a page of any color. */
  sky: Color,
  /** Text on the sky: over the page itself on a wide screen and over the panel on a phone. */
  onSky: Color,
  /** The rooftop sign: the face of a letter, its lower side and the face of a letter that went out. */
  sign: z.object({ face: Color, side: Color, off: Color }),
  /** The small tag on the sky that invites to write. */
  tag: z.object({ face: Color, side: Color }),
  /** The buttons: the contact is the only colored one, the main document stands out more than the other one. */
  keys: z.object({ primary: Key, neutral: Key, secondary: Key }),
  /** Structures on the roof. */
  steel: Color,
  steelShade: Color,
  concrete: Color,
  concreteShade: Color,
  concreteJoint: Color,
  soil: Color,
  soilDeep: Color,
  stone: Color,
  stoneShade: Color,
  online: Color,
  pipes: z.tuple([Pipe, Pipe, Pipe]),
});

export const ThemesSchema = z.object({ light: ThemeTokens, dark: ThemeTokens });

export type Pipe = z.infer<typeof Pipe>;
export type Theme = z.infer<typeof ThemeTokens>;
export type Themes = z.infer<typeof ThemesSchema>;
export type ThemeName = keyof Themes;
export const THEME_NAMES = ["light", "dark"] as const satisfies readonly ThemeName[];
