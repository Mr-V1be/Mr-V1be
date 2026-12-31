import { describeOwner, describeSkill, isLive, type Profile } from "../../domain/profile.js";
import type { ThemeName } from "../../domain/theme.js";
import { GENERATED_PATHS } from "../artifacts.js";
import type { LayoutName } from "../house/layout.js";
import { el } from "../svg-markup.js";

/** Below this width GitHub shows the README in one column as wide as the screen. */
const PHONE_MEDIA = "(max-width: 600px)";
const DARK_MEDIA = "(prefers-color-scheme: dark)";
/**
 * For people who chose a theme on GitHub itself its script replaces the whole media query of every source that contains
 * the exact text "(prefers-color-scheme: dark)", losing the width condition. Without the space the script leaves the
 * query alone.
 */
const PHONE_DARK_MEDIA = `${PHONE_MEDIA} and (prefers-color-scheme:dark)`;

type PathOf = (theme: ThemeName, layout: LayoutName) => string;

/** `align="top"` and the absence of whitespace between the pictures make them join without gaps. */
function picture(pathOf: PathOf, alt: string, width: string): string {
  return el("picture", {}, [
    el("source", { media: PHONE_DARK_MEDIA, srcset: pathOf("dark", "phone") }),
    el("source", { media: PHONE_MEDIA, srcset: pathOf("light", "phone") }),
    el("source", { media: DARK_MEDIA, srcset: pathOf("dark", "desktop") }),
    el("img", { src: pathOf("light", "desktop"), width, align: "top", alt }),
  ]);
}

const link = (href: string, content: string) => el("a", { href }, [content]);

export function renderReadme(profile: Profile): string {
  const { owner, skills, actions, liveBranch, generatedNotice } = profile;
  const published = (path: string) =>
    `https://raw.githubusercontent.com/${owner.login}/${owner.login}/${liveBranch}/${path}`;
  const floors = skills.map((skill) => {
    const live = isLive(profile, skill);
    const pathOf: PathOf = (theme, layout) => {
      const path = GENERATED_PATHS.floor(skill.id, live, theme, layout);
      return live ? published(path) : path;
    };
    return picture(pathOf, describeSkill(skill), "100%");
  });
  const share = `${(100 / actions.length).toFixed(4)}%`;
  const house = [
    // The buttons are far below the first screen, so the roof leads to the main contact too.
    link(actions[0].url, picture(GENERATED_PATHS.roof, describeOwner(profile), "100%")),
    ...floors,
    ...actions.map((action) =>
      link(
        action.url,
        picture((theme, layout) => GENERATED_PATHS.button(action.id, theme, layout), action.label, share),
      ),
    ),
  ];
  return `<!-- ${generatedNotice} -->\n\n${el("p", { align: "center" }, house)}\n`;
}
