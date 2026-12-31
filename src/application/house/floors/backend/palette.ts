import type { Pipe, Theme, ThemeName } from "../../../../domain/theme.js";

/** Shades of the basement, all taken from its wall. */
export const TONE = {
  wall: "#12222C",
  tile: "#162A35",
  seam: "#0F1D25",
  floor: "#1D323E",
  text: "#E3F1F6",
  /** Things fixed to the wall are quieter than the racks. */
  tray: "#2B4655",
  trayDark: "#1C313C",
  cable: "#1A2F3A",
  frame: "#2A4655",
  frameDark: "#1F3743",
  bay: "#0B161C",
  face: "#3A5D6E",
  faceDark: "#2B4857",
  mark: "#6E98AA",
  safe: "#3BB08B",
} as const;

/** What a line carries: the request, the backup, and the answer that leaves for the shaft. */
export type Purpose = "request" | "backup" | "answer";

/** Lines of the room have the colors of the pipes that carry the same thing. */
export function linesOf({ pipes: [request, backup, answer] }: Theme): Readonly<Record<Purpose, Pipe>> {
  return { request, backup, answer };
}

/** In the dark the screen and the calm lamps look brighter. */
export const LIGHT: Readonly<
  Record<ThemeName, { readonly lamp: string; readonly screen: string; readonly chart: number }>
> = {
  light: { lamp: "#2F8A72", screen: "#13293A", chart: 0.16 },
  dark: { lamp: TONE.safe, screen: "#17344A", chart: 0.28 },
};
