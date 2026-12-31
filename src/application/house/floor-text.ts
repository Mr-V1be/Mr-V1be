import { describeAvailability, isConclusive, type Availability } from "../../domain/availability.js";
import type { Skill } from "../../domain/profile.js";
import type { TextStyle } from "../ports.js";
import { assertFits } from "./kit/fit.js";
import type { ImageCanvas } from "./kit/image-canvas.js";
import { PALETTE } from "./kit/palette.js";
import type { FloorScene } from "./kit/scene.js";
import { circle } from "./kit/shapes.js";
import { breathe } from "./kit/states.js";
import { roomRect, sceneOrigin, type Layout } from "./layout.js";

/** The live line of a floor: how many of the monitored sites answered. */
export interface Status {
  readonly availability: Availability;
  readonly label: string;
}

/**
 * `rise`: from the middle of the wall up to the title. `tail`: what letters take below the baseline, in the size of the
 * letters.
 */
const TEXT = { titleSpacing: -0.026, rise: 14, underTitle: 8, beforeScene: 8, tail: 0.25 } as const;
/** `size` and `middle` are shares of the size of a line and of the label itself. */
const STATUS = {
  size: 0.97,
  middle: 0.35,
  underLines: 34,
  overTitle: 3,
  online: PALETTE.green,
  partly: PALETTE.yellow,
} as const;
const LAMP = { radius: 5.5, gap: 9 } as const;
const LAMP_WIDTH = LAMP.radius * 2 + LAMP.gap;

/** Where the words stand: a column beside the scene on a wide page, lines over the scene on a phone. */
interface Column {
  readonly x: number;
  readonly width: number;
  /** Baselines of the title and of the first line. */
  readonly title: number;
  readonly lines: number;
  /** Letters may not go below it. */
  readonly bottom: number;
}

function columnOf(geometry: Layout): Column {
  const { text, room: size } = geometry;
  const room = roomRect(geometry);
  const scene = sceneOrigin(geometry);
  const x = room.x + text.x;
  const wall = size.height - size.floor;
  const [title, right, bottom] =
    text.place === "top"
      ? [room.y + text.top, room.x + room.width - text.x, scene.y]
      : [room.y + wall / 2 - TEXT.rise, scene.x - TEXT.beforeScene, room.y + wall];
  return { x, width: right - x, title, lines: title + TEXT.underTitle + text.leading, bottom };
}

/** The title of a floor, its lines and, for the monitored servers, the status. */
export function drawFloorText(
  canvas: ImageCanvas,
  skill: Skill,
  palette: FloorScene["palette"],
  status?: Status,
): string[] {
  const { text } = canvas.geometry;
  const column = columnOf(canvas.geometry);
  const title: TextStyle = { role: "display", size: text.title, letterSpacing: TEXT.titleSpacing };
  const line: TextStyle = { role: "heading", size: text.line };
  const lastLine = column.lines + (skill.lines.length - 1) * text.leading;
  assertFits(canvas, skill.title, title, column.width);
  for (const words of skill.lines) assertFits(canvas, words, line, column.width);
  if (lastLine + text.line * TEXT.tail > column.bottom)
    throw new Error(`${skill.title}: ${skill.lines.length} lines are too many for the ${canvas.layout} layout`);
  return [
    canvas.text(skill.title, column.x, column.title, title, palette.title),
    ...skill.lines.map((words, index) =>
      canvas.text(words, column.x, column.lines + index * text.leading, line, palette.line),
    ),
    ...(status === undefined || !isConclusive(status.availability)
      ? []
      : drawStatus(canvas, status, column, { title: canvas.measure(skill.title, title), lastLine })),
  ];
}

/** Under the lines; on a phone the scene starts right there, so the status stands at the other end of the title. */
function drawStatus(
  canvas: ImageCanvas,
  { availability, label }: Status,
  column: Column,
  { title, lastLine }: { readonly title: number; readonly lastLine: number },
): string[] {
  const { text } = canvas.geometry;
  const words = describeAvailability(label, availability);
  const style: TextStyle = { role: "heading", size: text.line * STATUS.size };
  const beside = text.place === "top";
  assertFits(canvas, words, style, column.width - LAMP_WIDTH - (beside ? title + LAMP.gap : 0));
  const x = beside ? column.x + column.width - canvas.measure(words, style) : column.x + LAMP_WIDTH;
  const baseline = beside ? column.title - STATUS.overTitle : lastLine + STATUS.underLines;
  const color = availability.up === availability.total ? STATUS.online : STATUS.partly;
  return [
    circle(x - LAMP.gap - LAMP.radius, baseline - style.size * STATUS.middle, LAMP.radius, color, {
      class: breathe(canvas.motion),
    }),
    canvas.text(words, x, baseline, style, color),
  ];
}
