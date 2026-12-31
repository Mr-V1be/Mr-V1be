import type { FloorScene } from "../kit/scene.js";
import { automation } from "./automation/scene.js";
import { backend } from "./backend/scene.js";
import { desktop } from "./desktop/scene.js";
import { games } from "./games/scene.js";
import { mobile } from "./mobile/scene.js";
import { web } from "./web/scene.js";

/** Scenes by the id of the skill in profile.yaml. */
export const SCENES: Readonly<Record<string, FloorScene>> = { web, automation, mobile, desktop, games, backend };
