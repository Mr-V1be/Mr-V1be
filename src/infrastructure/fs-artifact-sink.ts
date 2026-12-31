import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Artifact, ArtifactSink, Publication } from "../application/ports.js";

/** For files and folders that may not exist yet. */
async function unlessMissing<Content>(content: Promise<Content>): Promise<Content | undefined> {
  try {
    return await content;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

export class FsArtifactSink implements ArtifactSink {
  /** `folders` hold nothing but artifacts: a file that is not one of them is left from an older version. */
  constructor(
    private readonly root: string,
    private readonly folders: readonly string[],
  ) {}

  async publish(artifacts: readonly Artifact[]): Promise<Publication> {
    return { written: await this.write(artifacts), removed: await this.removeLeftovers(artifacts) };
  }

  private async write(artifacts: readonly Artifact[]): Promise<readonly string[]> {
    const written: string[] = [];
    for (const { path, content } of artifacts) {
      const target = join(this.root, path);
      if ((await unlessMissing(readFile(target, "utf8"))) === content) continue;
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, content, "utf8");
      written.push(path);
    }
    return written;
  }

  private async removeLeftovers(artifacts: readonly Artifact[]): Promise<readonly string[]> {
    const current = new Set(artifacts.map(({ path }) => path));
    const files = await Promise.all(
      this.folders.map(async (folder) => {
        const entries = (await unlessMissing(readdir(join(this.root, folder), { withFileTypes: true }))) ?? [];
        return entries.filter((entry) => entry.isFile()).map((entry) => `${folder}/${entry.name}`);
      }),
    );
    const leftovers = files.flat().filter((path) => !current.has(path));
    await Promise.all(leftovers.map((path) => unlink(join(this.root, path))));
    return leftovers;
  }
}
