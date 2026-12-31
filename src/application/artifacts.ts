import type { ThemeName } from "../domain/theme.js";
import type { LayoutName } from "./house/layout.js";

const COMMITTED_FOLDER = "assets/generated";
/** Never committed to main: the workflow publishes this folder to the live branch. */
const LIVE_FOLDER = "live";

/** These folders hold nothing but generated images, so any other file in them is a leftover. */
export const IMAGE_FOLDERS: readonly string[] = [COMMITTED_FOLDER, LIVE_FOLDER];

const image = (folder: string, name: string, theme: ThemeName, layout: LayoutName) =>
  `${folder}/${name}-${layout}-${theme}.svg`;

/** One place that names every generated file, shared by the generator and the README links. */
export const GENERATED_PATHS = {
  readme: "README.md",
  roof: (theme: ThemeName, layout: LayoutName) => image(COMMITTED_FOLDER, "roof", theme, layout),
  floor: (skill: string, live: boolean, theme: ThemeName, layout: LayoutName) =>
    image(live ? LIVE_FOLDER : COMMITTED_FOLDER, `floor-${skill}`, theme, layout),
  button: (action: string, theme: ThemeName, layout: LayoutName) =>
    image(COMMITTED_FOLDER, `button-${action}`, theme, layout),
} as const;
