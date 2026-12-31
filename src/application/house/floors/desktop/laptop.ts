import { clipped } from "../../kit/clip.js";
import { windowButtons } from "../../kit/marks.js";
import type { SceneContext } from "../../kit/scene.js";
import { box, group, path, rect } from "../../kit/shapes.js";
import type { Rect } from "../../layout.js";
import { FILES, FOLDER, PAGE, drawAwaitedFile, drawFile, drawFolder, sentAt, type SharedFile } from "./files.js";
import { GEAR, UI } from "./palette.js";
import { POPPED, SHRUNK, storyOf } from "./story.js";

const BEZEL = 4;
const BASE = { height: 6, lip: 6, feet: 1.4 } as const;
const HINGE = { height: 2, inset: 10 } as const;
const TITLE_BAR = 10;
const BUTTONS = { radius: 1.9, step: 6.5 } as const;
const GRID = { columns: 3, rows: 2 } as const;
const LABEL = { gap: 2.6, height: 2.4, width: 13 } as const;
/** From the last byte on the monitor to the file on the laptop. */
const DELIVERY = { from: 0.35, to: 0.8 } as const;

export interface LaptopPlace {
  readonly center: number;
  /** Surface the laptop stands on. */
  readonly bottom: number;
  readonly lid: { readonly width: number; readonly height: number };
}

/** The base is wider than the lid; this is its left end. */
export const laptopStart = ({ center, lid }: LaptopPlace) => center - lid.width / 2 - BASE.lip;

export function drawLaptop(context: SceneContext, { center, bottom, lid }: LaptopPlace): string {
  const left = center - lid.width / 2;
  const deck = bottom - BASE.feet - BASE.height;
  const top = deck - HINGE.height - lid.height;
  const base = { x: left - BASE.lip, width: lid.width + BASE.lip * 2 };
  const screen: Rect = {
    x: left + BEZEL,
    y: top + BEZEL,
    width: lid.width - BEZEL * 2,
    height: lid.height - BEZEL * 2 - 1,
  };
  return group([
    ...[base.x + 12, base.x + base.width - 22].map((x) =>
      rect(x, deck + BASE.height - 1, 10, BASE.feet + 1, GEAR.body, 0.6),
    ),
    rect(left + HINGE.inset, deck - HINGE.height - 1, lid.width - HINGE.inset * 2, HINGE.height + 2, GEAR.side),
    rect(left, top, lid.width, lid.height, GEAR.body, 6),
    drawFolderWindow(context, screen),
    path(`M${base.x} ${deck}h${base.width}v2.4q0 3.6 -5 3.6h${-(base.width - 10)}q-5 0 -5 -3.6z`, GEAR.metal),
    rect(base.x, deck, base.width, 2, GEAR.shine),
    path(`M${center - 11} ${deck}h22q-0.6 2.6 -3 2.6h-16q-2.4 0 -3 -2.6z`, GEAR.side),
  ]);
}

/** The same folder on another system: tiles instead of rows, and the buttons of the window on the left. */
function drawFolderWindow(context: SceneContext, screen: Rect): string {
  const content: Rect = {
    x: screen.x,
    y: screen.y + TITLE_BAR,
    width: screen.width,
    height: screen.height - TITLE_BAR,
  };
  const middle = screen.y + TITLE_BAR / 2;
  const tile = { width: content.width / GRID.columns, height: PAGE.height + LABEL.gap + LABEL.height };
  const gap = (content.height - tile.height * GRID.rows) / (GRID.rows + 1);
  const step = tile.height + gap;
  const place = (index: number) => ({
    center: content.x + tile.width * ((index % GRID.columns) + 0.5),
    top: content.y + gap + Math.floor(index / GRID.columns) * step,
  });
  return clipped(context, { ...screen, radius: 3 }, [
    box(screen, UI.main),
    rect(screen.x, screen.y, screen.width, TITLE_BAR, UI.title),
    ...windowButtons(screen.x + BUTTONS.step, middle, BUTTONS.radius, BUTTONS.step),
    rect(screen.x + screen.width / 2 - 12, middle - 1.2, 24, 2.4, UI.quiet, 1.2),
    drawFolderTile(place(0)),
    ...FILES.map((file, index) => drawFileTile(context, file, place(index + 1))),
  ]);
}

interface TilePlace {
  readonly center: number;
  readonly top: number;
}

const label = ({ center, top }: TilePlace, color: string) =>
  rect(center - LABEL.width / 2, top + PAGE.height + LABEL.gap, LABEL.width, LABEL.height, color, LABEL.height / 2);

function drawFolderTile(place: TilePlace): string {
  return group([
    drawFolder(place.center - FOLDER.width / 2, place.top + PAGE.height - FOLDER.height),
    label(place, UI.text),
  ]);
}

/** The old version fades when the laptop hears about a new one; its place stays until the new one lands there. */
function drawFileTile({ motion }: SceneContext, file: SharedFile, place: TilePlace): string {
  const sent = sentAt(file);
  const x = place.center - PAGE.width / 2;
  const renew = storyOf(motion).change(POPPED, [
    { ...file.announced, css: SHRUNK },
    { from: sent + DELIVERY.from, to: sent + DELIVERY.to, css: POPPED },
  ]);
  return group([
    drawAwaitedFile(x, place.top, UI.awaited),
    label(place, UI.awaited),
    group([drawFile(file.kind, x, place.top), label(place, UI.quiet)], {
      class: renew,
      opacity: file.still === 1 ? 1 : 0,
    }),
  ]);
}
