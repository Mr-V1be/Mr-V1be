import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GENERATED_PATHS, IMAGE_FOLDERS } from "../application/artifacts.js";
import { renderHouse } from "../application/house/render-house.js";
import { renderReadme } from "../application/readme/render-readme.js";
import { ProfileSchema } from "../domain/profile.js";
import { ThemesSchema } from "../domain/theme.js";
import { FileImageSource } from "../infrastructure/file-image-source.js";
import { FsArtifactSink } from "../infrastructure/fs-artifact-sink.js";
import { HttpAvailabilityProbe } from "../infrastructure/http-availability-probe.js";
import { jsonLogger } from "../infrastructure/logger.js";
import { OpentypeOutliner } from "../infrastructure/opentype-outliner.js";
import { loadYaml } from "../infrastructure/yaml-config.js";

// Composition root: the only place that knows about files, fonts and the network.
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CONFIG = { profile: "profile/profile.yaml", themes: "profile/themes.yaml" } as const;
const FONTS = { display: "assets/fonts/Manrope-ExtraBold.ttf", heading: "assets/fonts/Manrope-Bold.ttf" } as const;

async function main(): Promise<void> {
  const [profile, themes, outliner] = await Promise.all([
    loadYaml(ROOT, CONFIG.profile, ProfileSchema),
    loadYaml(ROOT, CONFIG.themes, ThemesSchema),
    OpentypeOutliner.load(ROOT, FONTS),
  ]);
  const availability = await new HttpAvailabilityProbe(jsonLogger).check(profile.monitoring.sites);
  const house = await renderHouse({ profile, themes, outliner, images: new FileImageSource(ROOT), availability });
  const artifacts = [...house, { path: GENERATED_PATHS.readme, content: renderReadme(profile) }];
  const { written, removed } = await new FsArtifactSink(ROOT, IMAGE_FOLDERS).publish(artifacts);
  jsonLogger.info("profile.generated", { artifacts: artifacts.length, written: written.length, removed, availability });
}

main().catch((error: unknown) => {
  jsonLogger.error("profile.failed", {
    error: error instanceof Error ? (error.stack ?? error.message) : String(error),
  });
  process.exitCode = 1;
});
