import type { Availability } from "../../domain/availability.js";
import { isLive, type Profile } from "../../domain/profile.js";
import { THEME_NAMES, type Themes } from "../../domain/theme.js";
import { GENERATED_PATHS } from "../artifacts.js";
import type { Artifact, ImageSource, TextOutliner } from "../ports.js";
import { SCENES } from "./floors/index.js";
import { ImageCanvas } from "./kit/image-canvas.js";
import { LAYOUT_NAMES, LAYOUTS } from "./layout.js";
import { renderFloor } from "./render-floor.js";
import { renderButton } from "./shell/entrance.js";
import { renderRoof } from "./shell/roof.js";

export interface HouseInput {
  readonly profile: Profile;
  readonly themes: Themes;
  readonly outliner: TextOutliner;
  readonly images: ImageSource;
  readonly availability: Availability;
}

/** Draws every image of the page: the roof, the floors and the buttons, in each theme and layout. */
export async function renderHouse({
  profile,
  themes,
  outliner,
  images,
  availability,
}: HouseInput): Promise<Artifact[]> {
  const status = { availability, label: profile.monitoring.label };
  const floors = profile.skills.map((skill) => {
    const scene = SCENES[skill.id];
    if (scene === undefined) throw new Error(`No scene for the skill ${skill.id}`);
    return { skill, scene, live: isLive(profile, skill) };
  });
  const basement = floors.find(({ scene }, index) => scene.basement === true && index < floors.length - 1);
  if (basement !== undefined)
    throw new Error(
      `The pipes start on the floor of ${basement.skill.id}, so it has to be the last skill in profile.yaml`,
    );
  const files = [...new Set(floors.flatMap(({ scene }) => scene.images))];
  const pictures = new Map(
    await Promise.all(files.map(async (file) => [file, await images.dataUri(`assets/scenes/${file}`)] as const)),
  );

  return THEME_NAMES.flatMap((theme) =>
    LAYOUT_NAMES.flatMap((layout): Artifact[] => {
      const canvas = () => new ImageCanvas(theme, themes[theme], LAYOUTS[layout], outliner, pictures);
      return [
        { path: GENERATED_PATHS.roof(theme, layout), content: renderRoof(canvas(), profile) },
        ...floors.map(({ skill, scene, live }, index) => ({
          path: GENERATED_PATHS.floor(skill.id, live, theme, layout),
          content: renderFloor(canvas(), { skill, scene, index, ...(live ? { status } : {}) }),
        })),
        ...profile.actions.map((action, index) => ({
          path: GENERATED_PATHS.button(action.id, theme, layout),
          content: renderButton(canvas(), action, { index, count: profile.actions.length }),
        })),
      ];
    }),
  );
}
