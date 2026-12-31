import { FLAT_ENDS, circle, group, path, rect, stroke } from "../../kit/shapes.js";
import type { Span } from "../../kit/timeline.js";
import { GLYPH, PAPER } from "./palette.js";
import { STORY } from "./story.js";

export const PAGE = { width: 11, height: 13 } as const;

type FileKind = "text" | "picture" | "table" | "video" | "chart";

export interface SharedFile {
  readonly kind: FileKind;
  /** Lengths of the lines that stand for the name and the size. */
  readonly name: number;
  readonly size: number;
  /** When the file joins the list from above; absent for files the batch begins with. */
  readonly added?: Span;
  /** When the laptop learns about the new version and waits for it. */
  readonly announced: Span;
  /** Pieces of the transfer with the share that is ready after each of them. */
  readonly transfer: readonly (Span & { readonly share: number })[];
  /** Share of the transfer in the still picture. */
  readonly still: number;
}

const TOGETHER: Span = { from: 15.9, to: 17.1 };

/** In the order they are sent. */
export const FILES: readonly SharedFile[] = [
  {
    kind: "text",
    name: 46,
    size: 13,
    announced: { from: 6.5, to: 6.8 },
    transfer: [{ from: 7.3, to: 8.3, share: 1 }],
    still: 1,
  },
  {
    kind: "picture",
    name: 34,
    size: 16,
    announced: { from: 6.65, to: 6.95 },
    transfer: [{ from: 9.1, to: 10.1, share: 1 }],
    still: 1,
  },
  {
    kind: "table",
    name: 54,
    size: 13,
    announced: { from: 6.8, to: 7.1 },
    transfer: [
      { from: 10.9, to: 11.7, share: 0.45 },
      { ...TOGETHER, share: 1 },
    ],
    still: 0.62,
  },
  {
    kind: "video",
    name: 40,
    size: 18,
    added: { from: 12.9, to: 13.4 },
    announced: { from: 15.5, to: 15.8 },
    transfer: [{ ...TOGETHER, share: 1 }],
    still: 0,
  },
  {
    kind: "chart",
    name: 50,
    size: 13,
    added: { from: 13.8, to: 14.3 },
    announced: { from: 15.65, to: 15.95 },
    transfer: [{ ...TOGETHER, share: 1 }],
    still: 0,
  },
];

/** The moment the last byte is sent. */
export function sentAt(file: SharedFile): number {
  return Math.max(...file.transfer.map(({ to }) => to));
}

/** Files that were on their way when the connection broke or joined the queue without it. */
export function waitedOffline(file: SharedFile): boolean {
  return sentAt(file) > STORY.online.to;
}

const SHEET = "M1.4 0H7.6L11 3.4V11.6Q11 13 9.6 13H1.4Q0 13 0 11.6V1.4Q0 0 1.4 0Z";

const GLYPHS: Readonly<Record<FileKind, readonly string[]>> = {
  text: [stroke("M2.6 6H8.4M2.6 8.2H8.4M2.6 10.4H6.2", GLYPH.blue, 1.2)],
  picture: [circle(3.6, 6, 1.1, GLYPH.orange), path("M1.8 11L4.7 7.6L6.2 9.2L7.4 7.8L9.4 11Z", GLYPH.green)],
  table: [rect(2.2, 5.6, 6.6, 5.4, GLYPH.green, 0.8), stroke("M2.2 8.3H8.8M5.5 5.6V11", PAPER.page, 0.9, FLAT_ENDS)],
  video: [
    path("M4 5.4L8.4 8.2L4 11Z", GLYPH.red, { stroke: GLYPH.red, "stroke-width": 0.8, "stroke-linejoin": "round" }),
  ],
  chart: [stroke("M3 11V8.6M5.5 11V5.8M8 11V7.2", GLYPH.orange, 1.5, FLAT_ENDS)],
};

/** A sheet of paper with a folded corner; the same drawing stands in both windows. */
export function drawFile(kind: FileKind, x: number, y: number): string {
  return group([path(SHEET, PAPER.page), path("M7.6 0L11 3.4H8.6Q7.6 3.4 7.6 2.4Z", PAPER.fold), ...GLYPHS[kind]], {
    transform: `translate(${x} ${y})`,
  });
}

/** The place kept for a file that has not come yet. */
export function drawAwaitedFile(x: number, y: number, color: string): string {
  return path(SHEET, color, { transform: `translate(${x} ${y})` });
}

export const FOLDER = { width: 15, height: 12 } as const;

export function drawFolder(x: number, y: number): string {
  return group(
    [
      path("M0 10.4V1.4Q0 0 1.4 0H5L6.8 1.8H13.6Q15 1.8 15 3.2V10.4Z", PAPER.folderBack),
      rect(0, 3.6, FOLDER.width, FOLDER.height - 3.6, PAPER.folder, 1.4),
    ],
    { transform: `translate(${x} ${y})` },
  );
}
