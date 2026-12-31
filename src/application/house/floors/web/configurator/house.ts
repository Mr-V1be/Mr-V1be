import { square } from "../../../kit/outlines.js";
import { PALETTE } from "../../../kit/palette.js";
import type { SceneContext } from "../../../kit/scene.js";
import { FLAT_ENDS, box, circle, group, path, rect, stroke } from "../../../kit/shapes.js";
import { HIDDEN, SHOWN } from "../../../kit/states.js";
import { becomes } from "../../../kit/timeline.js";
import type { Rect } from "../../../layout.js";
import { ACT, changeInAct } from "../story.js";
import {
  AXIS,
  BOARD,
  DECK,
  DOOR,
  DOOR_GLASS,
  EAVES,
  ENTRANCE,
  LEVEL,
  ROOF,
  SEAMS,
  STEPS,
  WALL,
  WINDOWS,
  roofOutline,
  seams,
} from "./plan.js";
import { drawRooms } from "./rooms.js";

const COLOR = {
  roof: "#51606B",
  seam: "#3F4C56",
  ridge: "#36424B",
  eaves: "#252E35",
  gutter: "#3F4C56",
  soffit: "#C99C6C",
  frame: "#20282E",
  door: "#7B4B34",
  plank: "#673C29",
  glass: "#FFDC9C",
  tread: "#D6AB7B",
  riser: "#AD8058",
  under: "#3E474B",
  slat: "#323A3E",
  pot: "#EFE6D2",
  bush: "#5F8670",
} as const;
interface Cladding {
  readonly boards: readonly string[];
  readonly gap: string;
}
/** Boards come in close shades, so the wall looks like timber and not like a filled box. */
const GRAPHITE: Cladding = { boards: ["#4A4E50", "#464A4C", "#4E5254"], gap: "#383C3E" };
const LARCH: Cladding = { boards: ["#C4935F", "#BC8A56", "#CB9C69"], gap: "#97693E" };
const GAP = 0.6;
const FRAME = 1.4;
/** The new colour runs down the wall, board after board. */
const RECLAD = { delay: 0.036, seconds: 0.3 } as const;

const BOARDS = Array.from({ length: WALL.height / BOARD }, (_, index) => index);

const board = (index: number): Rect => ({ x: WALL.x, y: WALL.y + index * BOARD, width: WALL.width, height: BOARD });
const joint = (index: number): Rect => ({ ...board(index), y: WALL.y + (index + 1) * BOARD - GAP, height: GAP });
const shadeOf = ({ boards }: Cladding, index: number) => (index * 2) % boards.length;

function drawFacade(context: SceneContext, act: number): readonly string[] {
  const graphite = GRAPHITE.boards.map((color, shade) =>
    path(
      BOARDS.filter((index) => shadeOf(GRAPHITE, index) === shade)
        .map((index) => square(board(index)))
        .join(""),
      color,
    ),
  );
  const paint = (index: number) =>
    changeInAct(context, act, HIDDEN, [becomes(SHOWN, ACT.reply, RECLAD.seconds)], ACT.siteAway, index * RECLAD.delay);
  const larch = BOARDS.map((index) =>
    group([box(board(index), LARCH.boards[shadeOf(LARCH, index)] ?? LARCH.gap), box(joint(index), LARCH.gap)], {
      class: paint(index),
      opacity: 0,
    }),
  );
  return [...graphite, path(BOARDS.map((index) => square(joint(index))).join(""), GRAPHITE.gap), ...larch];
}

function drawRoof(): readonly string[] {
  const { x, y, width, height } = EAVES;
  const ridge = { x: AXIS - ROOF.ridge, width: ROOF.ridge * 2 };
  return [
    path(roofOutline(), COLOR.roof),
    stroke(seams().join(""), COLOR.seam, 1, FLAT_ENDS),
    stroke(
      `M${AXIS - ROOF.eaves} ${LEVEL.eaves}L${ridge.x} ${LEVEL.ridge}H${ridge.x + ridge.width}` +
        `L${AXIS + ROOF.eaves} ${LEVEL.eaves}`,
      COLOR.ridge,
      1.8,
    ),
    rect(x, y, width, height, COLOR.eaves, 1),
    rect(x, y, width, 1.4, COLOR.gutter, 0.7),
    rect(WALL.x, WALL.y, WALL.width, 1.6, COLOR.soffit),
  ];
}

function inside({ x, y, width, height }: Rect, border: number): Rect {
  return { x: x + border, y: y + border, width: width - border * 2, height: height - border * 2 };
}

function drawWindows(): readonly string[] {
  const bars = WINDOWS.map(({ x, y, width, height }) =>
    square({ x: x + (width - FRAME) / 2, y, width: FRAME, height }),
  );
  return [
    path(WINDOWS.map(square).join(""), COLOR.frame),
    ...drawRooms(WINDOWS.map((opening) => inside(opening, FRAME))),
    path(bars.join(""), COLOR.frame),
  ];
}

function drawDoor(): readonly string[] {
  const leaf = inside(DOOR, FRAME);
  const planks = [-5.4, -2.7, 2.7, 5.4].map((offset) => `M${AXIS + offset} ${leaf.y}v${leaf.height}`);
  return [
    box(DOOR, COLOR.frame),
    box(leaf, COLOR.door),
    stroke(planks.join(""), COLOR.plank, 0.7, FLAT_ENDS),
    box(DOOR_GLASS, COLOR.glass),
    rect(AXIS + 3.4, leaf.y + 11, 1.3, 11, PALETTE.metal, 0.65),
  ];
}

function drawEntrance(): readonly string[] {
  const { axes, lamp, bush, pot } = ENTRANCE;
  return axes.flatMap((x) => [
    rect(x - lamp.width / 2, lamp.top, lamp.width, lamp.height, COLOR.frame, 0.6),
    rect(x - 0.6, lamp.top + 1, 1.2, lamp.height - 2, COLOR.glass),
    circle(x, bush.y, bush.radius, COLOR.bush),
    path(pot(x), COLOR.pot),
  ]);
}

function drawDeck(): readonly string[] {
  const { x, y, width, height } = DECK;
  const step = (left: number, top: number, wide: number) =>
    rect(left, top, wide, STEPS.height, COLOR.riser) + rect(left, top, wide, 1.2, COLOR.tread);
  return [
    rect(x + 2, y + height, width - 4, LEVEL.ground - y - height, COLOR.under),
    // The slats under the deck stand in line with the seams of the roof.
    stroke(
      SEAMS.filter((distance) => distance < width / 2 - 2)
        .flatMap((distance) => [-distance, distance].map((offset) => `M${AXIS + offset} ${y + height}V${LEVEL.ground}`))
        .join(""),
      COLOR.slat,
      1,
      FLAT_ENDS,
    ),
    step(x, y, width),
    ...Array.from({ length: STEPS.count - 1 }, (_, index) =>
      step(STEPS.x, y + (index + 1) * STEPS.height, STEPS.width),
    ),
  ];
}

/** Only the boards of the facade ever change. */
export function drawHouse(context: SceneContext, act: number): readonly string[] {
  return [
    ...drawFacade(context, act),
    ...drawRoof(),
    ...drawWindows(),
    ...drawDoor(),
    ...drawEntrance(),
    ...drawDeck(),
  ];
}
