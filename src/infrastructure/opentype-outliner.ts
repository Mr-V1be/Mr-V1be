import { readFile } from "node:fs/promises";
import { join } from "node:path";
import opentype from "opentype.js";
import type { FontRole, Outline, Point, TextOutliner, TextStyle } from "../application/ports.js";
import { compactPath } from "./compact-path.js";

export type FontFiles = Readonly<Record<FontRole, string>>;

function pointsOf(command: opentype.PathCommand): readonly Point[] {
  switch (command.type) {
    case "M":
    case "L":
      return [command];
    case "Q":
      return [{ x: command.x1, y: command.y1 }, command];
    case "C":
      return [{ x: command.x1, y: command.y1 }, { x: command.x2, y: command.y2 }, command];
    case "Z":
      return [];
  }
}

export class OpentypeOutliner implements TextOutliner {
  private constructor(private readonly fonts: ReadonlyMap<FontRole, opentype.Font>) {}

  static async load(root: string, files: FontFiles): Promise<OpentypeOutliner> {
    const entries = await Promise.all(
      (Object.entries(files) as [FontRole, string][]).map(async ([role, file]) => {
        const buffer = await readFile(join(root, file));
        const font = opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));
        return [role, font] as const;
      }),
    );
    return new OpentypeOutliner(new Map(entries));
  }

  measure(text: string, style: TextStyle): number {
    return this.fontFor(text, style.role).getAdvanceWidth(text, style.size, this.options(style));
  }

  outline(text: string, x: number, baseline: number, style: TextStyle): Outline {
    const { commands } = this.fontFor(text, style.role).getPath(text, x, baseline, style.size, this.options(style));
    return { d: compactPath(commands), points: commands.flatMap(pointsOf) };
  }

  private options(style: TextStyle): opentype.RenderOptions {
    return { kerning: true, ...(style.letterSpacing === undefined ? {} : { letterSpacing: style.letterSpacing }) };
  }

  /** A letter the font does not have would come out as an empty box in the picture, so it stops the build. */
  private fontFor(text: string, role: FontRole): opentype.Font {
    const font = this.fonts.get(role);
    if (font === undefined) throw new Error(`No font registered for the role ${role}`);
    const missing = [...text].filter((char) => !font.hasChar(char));
    if (missing.length > 0) throw new Error(`The ${role} font has no letters for "${missing.join("")}" in "${text}"`);
    return font;
  }
}
