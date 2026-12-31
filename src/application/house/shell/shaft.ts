import type { Pipe } from "../../../domain/theme.js";
import type { ImageCanvas } from "../kit/image-canvas.js";
import type { Outlet, SceneContext } from "../kit/scene.js";
import { FLAT_ENDS, box, rect, solid, stroke } from "../kit/shapes.js";
import {
  branchEnd,
  floorHeight,
  pointInScene,
  roomRect,
  shaftRect,
  type Layout,
  type LayoutName,
  type Point,
  type Rect,
} from "../layout.js";
import { SLEEVE, drawFlange, drawOutlets, drawSleeve, drawTee, socketBox } from "./fittings.js";
import {
  PULSE,
  arrivalAt,
  departureAt,
  drawBranchLight,
  drawLight,
  flaringLamp,
  timeTo,
  type Flow,
  type Place,
} from "./pulse.js";
import { LAP } from "./walls.js";

const BACK = "#121A28";
/**
 * The rail that holds the pipes: below the outlet, and above the bends on the last floor. There is no valve there, so
 * where two lights meet in one pipe a longer clamp covers them.
 */
const RAIL = { color: "#232E42", height: 3, below: 66, above: { desktop: 46, phone: 0 }, clamp: 6, cover: 16 } as const;
/** The darker side of a pipe. */
const SIDE = 2;
/** Dark gap that shows a branch passing in front of another pipe. */
const BRIDGE = 3;
const JUNCTION = {
  top: 14,
  height: 26,
  inset: 8,
  radius: 4,
  body: "#2E3B54",
  side: "#212B40",
  lip: 3,
  lamp: { width: 8, height: 3, waiting: 0.35 },
  coupling: 5,
  conduit: 8,
} as const;
/** From the floor of the shaft up to the common centre of the bends, and from there up to the sleeves. */
const BEND: { readonly center: Readonly<Record<LayoutName, number>>; readonly sleeve: number; readonly step: number } =
  { center: { desktop: 84, phone: 40 }, sleeve: 8, step: 15 };

/** How far the middle of a light goes into the wall, which covers it there together with the flange. */
const INTO_WALL = 3;

/**
 * What runs in the pipes, in their order: requests of the house go down the first one, copies and answers go up the
 * others. The only pipe of a phone carries both, and its lights meet where nobody sees it: inside of a slab, under a
 * valve and, on the last floor, under the clamp of the rail.
 */
const FLOWS: Readonly<Record<LayoutName, readonly (readonly Flow[])[]>> = {
  desktop: [[{ direction: "down", enters: 0 }], [{ direction: "up", enters: 3 }], [{ direction: "up", enters: 0 }]],
  phone: [
    [
      { direction: "down", enters: 0 },
      { direction: "up", enters: 0 },
    ],
  ],
};

/** Place of one pipe in the shaft. */
interface Track {
  readonly x: number;
  readonly flows: readonly Flow[];
}

interface Run extends Track {
  readonly pipe: Pipe;
}

/** The shaft depends only on these two, so scenes can ask about it too. */
type House = Pick<SceneContext, "geometry" | "tokens">;

/**
 * A socket of the last floor, where the servers are plugged in. Both seconds are counted at the mouth of the socket.
 */
export interface SourcePort {
  readonly socket: Rect;
  readonly pipe: Pipe;
  /**
   * Second at which a request of the house first comes out of the mouth into the room; only in pipes that bring
   * requests.
   */
  readonly arrives?: number;
  /**
   * Second at which a light has to go into the mouth to be the one that runs up the pipe; only in pipes that take
   * answers.
   */
  readonly departs?: number;
}

/**
 * The sockets of the last floor on the floor's image, in the order of the pipes, from the top. All lights repeat every
 * `PULSE_SECONDS`. A phone has one socket with both seconds: requests come out of it and answers go back into it.
 */
export function sourcePorts(house: House): readonly SourcePort[] {
  const { geometry } = house;
  const { plate, body } = geometry.shaft.outlet;
  return pipeRuns(house).map((run) => {
    const mouth = (sourceWay(geometry, run).at(-1)?.at ?? 0) - INTO_WALL + geometry.wall + plate + body;
    const [down, up] = [
      run.flows.find(({ direction }) => direction === "down"),
      run.flows.find(({ direction }) => direction === "up"),
    ];
    return {
      socket: socketBox(roomFace(geometry), sourceLevel(geometry, run), geometry.shaft.outlet),
      pipe: run.pipe,
      ...(down === undefined ? {} : { arrives: arrivalAt(geometry, down.enters, mouth) }),
      ...(up === undefined ? {} : { departs: departureAt(geometry, up.enters, mouth) }),
    };
  });
}

/** What feeds a floor: the end of its branch. Its color is the color of everything that is plugged in there. */
export function outletOf(house: House, index: number): Outlet {
  const { geometry } = house;
  return {
    ...pointInScene(geometry, branchEnd(geometry)),
    socket: geometry.shaft.socketInEveryRoom,
    pipe: runOfFloor(pipeRuns(house), index).pipe,
  };
}

/** The pipes go from the servers through every floor to the box under the roof; every floor has its own branch. */
export function drawShaft(canvas: ImageCanvas, index: number, basement: boolean): string[] {
  const { geometry } = canvas;
  const shaft = shaftRect(geometry);
  const runs = pipeRuns(canvas);
  const middle = branchEnd(geometry).y;
  const rail = basement ? middle - RAIL.above[geometry.name] : middle + RAIL.below;
  const clamp = basement && runs.some(({ flows }) => flows.length > 1) ? RAIL.cover : RAIL.clamp;
  const top = index === 0 ? junctionBottom(geometry) - PULSE.length : 0;
  const wayOf = (each: Run) =>
    basement ? sourceWay(geometry, each) : [straight(each, top), straight(each, floorHeight(geometry))];
  return [
    box(shaft, BACK),
    rect(shaft.x, rail - RAIL.height / 2, shaft.width, RAIL.height, RAIL.color),
    ...runs.flatMap((each) => [
      ...(basement ? drawSourcePipe(geometry, each) : drawTube(geometry, each, top)),
      ...each.flows.map((flow) => drawLight(canvas, wayOf(each), flow, each.pipe.light)),
      ...sleeve(geometry, each, rail - clamp / 2, clamp),
    ]),
    ...(index === 0 ? drawJunction(canvas, runs) : runs.flatMap((each) => sleeve(geometry, each, shaft.y, SLEEVE))),
    ...(basement
      ? drawSource(geometry, runs)
      : runs.flatMap((each) => sleeve(geometry, each, shaft.y + shaft.height - SLEEVE, SLEEVE))),
    ...(basement ? [] : drawBranch(canvas, runOfFloor(runs, index), runs, middle)),
  ];
}

/** The pipes stand in the middle of the shaft with a whole step, so on a computer their edges fall on whole pixels. */
function pipeTracks(geometry: Layout): readonly Track[] {
  const shaft = shaftRect(geometry);
  const flows = FLOWS[geometry.name];
  return flows.map((each, at) => ({
    x: shaft.x + shaft.width / 2 + (at - (flows.length - 1) / 2) * step(geometry),
    flows: each,
  }));
}

function pipeRuns({ geometry, tokens }: House): readonly Run[] {
  return pipeTracks(geometry).flatMap((track, at) => {
    const pipe = tokens.pipes[at];
    return pipe === undefined ? [] : [{ ...track, pipe }];
  });
}

/** Floors take the pipes of the shaft in turn, from the roof down; the only pipe of a phone feeds all of them. */
function runOfFloor(runs: readonly Run[], floor: number): Run {
  const run = runs[floor % runs.length];
  if (run === undefined) throw new Error("The shaft has no pipes");
  return run;
}

function step({ shaft, name }: Layout): number {
  return Math.floor(shaft.width / (FLOWS[name].length + 1));
}

/** The edge of the room, where sockets are mounted; the wall overlaps the back of their plate. */
function roomFace(geometry: Layout): number {
  const room = roomRect(geometry);
  return room.x + room.width;
}

/** The common centre of the bends at the bottom of the shaft. */
function bendCenter(geometry: Layout): Point {
  const shaft = shaftRect(geometry);
  return { x: shaft.x + step(geometry) / 2, y: shaft.y + shaft.height - BEND.center[geometry.name] };
}

/** Height at which a pipe comes out of the wall before its bend. */
function sourceLevel(geometry: Layout, { x }: Track): number {
  const center = bendCenter(geometry);
  return center.y + x - center.x;
}

const straight = ({ x }: Track, y: number): Place => ({ at: y, x, y, turn: 0 });

/** From the ceiling of the last floor down the pipe and around its bend into the wall. */
function sourceWay(geometry: Layout, track: Track): readonly Place[] {
  const center = bendCenter(geometry);
  const radius = track.x - center.x;
  const bend = Array.from({ length: 90 / BEND.step + 1 }, (_, index): Place => {
    const turn = index * BEND.step;
    const angle = (turn * Math.PI) / 180;
    return {
      at: center.y + radius * angle,
      x: center.x + radius * Math.cos(angle),
      y: center.y + radius * Math.sin(angle),
      turn,
    };
  });
  const wall = shaftRect(geometry).x - INTO_WALL;
  const at = center.y + (radius * Math.PI) / 2 + center.x - wall;
  return [straight(track, 0), ...bend, { at, x: wall, y: center.y + radius, turn: 90 }];
}

function sleeve({ shaft }: Layout, { x }: Track, y: number, height: number): string[] {
  return drawSleeve(x, y, height, shaft.pipe);
}

function drawTube(geometry: Layout, { x, pipe }: Run, top: number): string[] {
  const {
    shaft: { pipe: width },
  } = geometry;
  const height = floorHeight(geometry) - top;
  return [
    rect(x - width / 2, top, width, height, pipe.tube),
    rect(x + width / 2 - SIDE, top, SIDE, height, pipe.shade),
  ];
}

/** Bends around one common centre keep the pipes at the same distance from each other all the way from the wall. */
function drawSourcePipe(geometry: Layout, { x, pipe }: Run): string[] {
  const {
    shaft: { pipe: width },
  } = geometry;
  const center = bendCenter(geometry);
  const line = (radius: number) =>
    `M${shaftRect(geometry).x} ${center.y + radius}H${center.x}` +
    `A${radius} ${radius} 0 0 0 ${center.x + radius} ${center.y}V0`;
  return [
    stroke(line(x - center.x), pipe.tube, width, FLAT_ENDS),
    stroke(line(x - center.x + (width - SIDE) / 2), pipe.shade, SIDE, FLAT_ENDS),
  ];
}

/**
 * From the pipe to the room, in front of the pipes on its way. Lights turn into it only where a socket shows that they
 * have come.
 */
function drawBranch(canvas: ImageCanvas, run: Run, runs: readonly Run[], y: number): string[] {
  const { geometry } = canvas;
  const { pipe: width, outlet, socketInEveryRoom } = geometry.shaft;
  const wall = shaftRect(geometry).x;
  const crossed = runs.filter((other) => other.x < run.x);
  const lights = (socketInEveryRoom ? run.flows : []).map((flow) => ({
    flow,
    ...drawBranchLight(canvas, { x: run.x, y }, wall - INTO_WALL, flow, run.pipe.light),
  }));
  return [
    ...crossed.map(({ x }) => rect(x - width / 2 - 1, y - width / 2 - BRIDGE, width + 2, width + BRIDGE * 2, BACK)),
    rect(wall, y - width / 2, run.x - wall, width, run.pipe.tube),
    rect(wall, y + width / 2 - SIDE, run.x - wall, SIDE, run.pipe.shade),
    ...lights.map(({ markup }) => markup),
    ...drawFlange(wall + LAP, y, width),
    ...drawTee(run.x, y, run.pipe, width),
    ...lights.flatMap(({ flow, second }) =>
      drawOutlets(roomFace(geometry), [{ y, pipe: run.pipe, flash: flaringLamp(canvas, second, flow) }], outlet),
    ),
  ];
}

function drawSource(geometry: Layout, runs: readonly Run[]): string[] {
  const { pipe: width, outlet } = geometry.shaft;
  const collar = bendCenter(geometry).y - BEND.sleeve - SLEEVE;
  return [
    ...runs.flatMap((run) => [
      ...sleeve(geometry, run, collar, SLEEVE),
      ...drawFlange(shaftRect(geometry).x + LAP, sourceLevel(geometry, run), width),
    ]),
    ...drawOutlets(
      roomFace(geometry),
      runs.map((run) => ({ y: sourceLevel(geometry, run), pipe: run.pipe })),
      outlet,
    ),
  ];
}

function junctionBottom(geometry: Layout): number {
  return shaftRect(geometry).y + JUNCTION.top + JUNCTION.height;
}

/** The box under the roof gathers the pipes into one conduit, which goes up to the sign. */
function drawJunction(canvas: ImageCanvas, runs: readonly Run[]): string[] {
  const { geometry } = canvas;
  const shaft = shaftRect(geometry);
  const { top, height, radius, body, side, lamp, coupling, conduit } = JUNCTION;
  const inset = Math.min(JUNCTION.inset, step(geometry) / 4);
  const area = { x: shaft.x + inset, y: shaft.y + top, width: shaft.width - inset * 2, height };
  const middle = shaft.x + shaft.width / 2;
  const bottom = junctionBottom(geometry);
  return [
    ...runs.flatMap((run) => sleeve(geometry, run, bottom - 1, coupling)),
    rect(middle - conduit / 2, 0, conduit, area.y, side),
    ...drawSleeve(middle, shaft.y, coupling, conduit),
    ...solid(area, { face: body, side }, JUNCTION.lip, radius),
    ...runs.flatMap((run) =>
      run.flows
        .slice(0, 1)
        .map((flow) =>
          rect(
            run.x - lamp.width / 2,
            area.y + (height - JUNCTION.lip) / 2 - lamp.height / 2,
            lamp.width,
            lamp.height,
            run.pipe.tube,
            lamp.height / 2,
            { class: flaringLamp(canvas, timeTo(geometry, flow, bottom), flow, lamp.waiting) },
          ),
        ),
    ),
  ];
}
