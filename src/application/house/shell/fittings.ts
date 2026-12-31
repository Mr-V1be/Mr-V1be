import type { Pipe } from "../../../domain/theme.js";
import { box, circle, rect, solid } from "../kit/shapes.js";
import type { OutletSize, Rect } from "../layout.js";

/** Fittings in the shaft are dull, so that the pipes stay behind the rooms; a socket in a room is lighter. */
const METAL = { face: "#7E8AA0", side: "#566278" } as const;
const SOCKET = { face: "#E3E9F1", side: "#AEB9C9", mouth: "#3A475E" } as const;
/** Fittings are wider than the pipe they hold by this much on each side. */
const GRIP = 2.5;
/** The darker side of all fittings. */
const SIDE = 2;
/** Length of the coupling where a pipe goes through a slab. */
export const SLEEVE = 7;

/** A coupling around a vertical pipe; lights slip under it. */
export function drawSleeve(x: number, y: number, height: number, pipe: number): string[] {
  return solid({ x: x - pipe / 2 - GRIP, y, width: pipe + GRIP * 2, height }, METAL, SIDE, 2);
}

/** The ring around a horizontal pipe where it goes into a wall that stands on the left of it. */
export function drawFlange(wall: number, y: number, pipe: number): string[] {
  return solid({ x: wall, y: y - pipe / 2 - GRIP, width: 4, height: pipe + GRIP * 2 }, METAL, SIDE, 1.5);
}

/** A round valve where a branch leaves the pipe. */
export function drawTee(x: number, y: number, pipe: Pipe, size: number): string[] {
  return [
    circle(x, y, size + 1, METAL.side),
    circle(x, y - 0.5, size + 0.5, METAL.face),
    circle(x, y - 0.5, size * 0.42, pipe.tube),
  ];
}

export interface Port {
  readonly y: number;
  readonly pipe: Pipe;
  /** The loop that makes the band of the socket flash when a light passes. */
  readonly flash?: string;
}

/** The body of a socket on the plate; the mouth for a plug is in the middle of its left face. */
export function socketBox(wall: number, y: number, { plate, body, height }: OutletSize): Rect {
  const socket = height * 0.56;
  return { x: wall - plate - body, y: y - socket / 2, width: body, height: socket };
}

/** Sockets seen from the side on their common wall plate. `wall` is the inner face of the wall. */
export function drawOutlets(wall: number, ports: readonly Port[], outlet: OutletSize): string[] {
  const { plate, body, height } = outlet;
  const from = Math.min(...ports.map((port) => port.y)) - height / 2;
  const to = Math.max(...ports.map((port) => port.y)) + height / 2;
  return [
    ...ports.flatMap(({ y, pipe, flash }) => {
      const socket = socketBox(wall, y, outlet);
      const rim = body * 0.3;
      const band = { x: socket.x + body - rim, y: socket.y, width: rim, height: socket.height };
      return [
        ...solid({ ...socket, x: socket.x + rim / 2, width: body - rim / 2 + 1 }, SOCKET, SIDE, body / 4),
        box(band, pipe.tube),
        ...(flash === undefined ? [] : [box(band, pipe.light, 0, { opacity: 0, class: flash })]),
        rect(socket.x, y - socket.height * 0.3, rim, socket.height * 0.6, SOCKET.mouth, rim / 3),
      ];
    }),
    ...solid({ x: wall - plate, y: from, width: plate, height: to - from }, SOCKET, SIDE, Math.min(1.5, plate / 2)),
  ];
}
