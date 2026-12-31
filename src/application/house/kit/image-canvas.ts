import type { Theme, ThemeName } from "../../../domain/theme.js";
import type { Outline, TextOutliner, TextStyle } from "../../ports.js";
import { el, svgDocument } from "../../svg-markup.js";
import type { Layout, Rect } from "../layout.js";
import { Motion } from "./motion.js";
import type { SceneContext } from "./scene.js";

/** Everything one image needs while it is being drawn: its theme, its layout, texts, pictures and loops. */
export class ImageCanvas implements SceneContext {
  readonly motion = new Motion();
  private readonly definitions: string[] = [];
  private lastId = 0;

  constructor(
    readonly theme: ThemeName,
    readonly tokens: Theme,
    readonly geometry: Layout,
    private readonly outliner: TextOutliner,
    private readonly pictures: ReadonlyMap<string, string>,
  ) {}

  get layout(): Layout["name"] {
    return this.geometry.name;
  }

  id(): string {
    return `i${this.lastId++}`;
  }

  define(markup: string): void {
    this.definitions.push(markup);
  }

  measure(text: string, style: TextStyle): number {
    return this.outliner.measure(text, style);
  }

  outline(text: string, x: number, baseline: number, style: TextStyle): Outline {
    return this.outliner.outline(text, x, baseline, style);
  }

  text(
    text: string,
    x: number,
    baseline: number,
    style: TextStyle,
    fill: string,
    anchor: "start" | "middle" | "end" = "start",
  ): string {
    const share = { start: 0, middle: 0.5, end: 1 }[anchor];
    const start = share === 0 ? x : x - this.measure(text, style) * share;
    return el("path", { d: this.outline(text, start, baseline, style).d, fill });
  }

  picture(path: string, box: Rect): string {
    const href = this.pictures.get(path);
    if (href === undefined) throw new Error(`${path} is not listed in the images of the scene`);
    return el("image", { href, ...box, preserveAspectRatio: "xMidYMin slice" });
  }

  render(height: number, title: string, children: readonly string[]): string {
    return this.renderWide(this.geometry.width, height, title, children);
  }

  /** For images that take only a part of the page's width. */
  renderWide(width: number, height: number, title: string, children: readonly string[]): string {
    const defs = this.definitions.length === 0 ? [] : [el("defs", {}, this.definitions)];
    return svgDocument(width, height, title, [this.motion.render(), ...defs, ...children]);
  }
}
