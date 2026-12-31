import { PALETTE } from "../../kit/palette.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, group, path, rect, stroke } from "../../kit/shapes.js";
import { breathe } from "../../kit/states.js";
import { SHELF } from "./cabinet.js";
import { PLASTIC } from "./palette.js";
import { LOOP_SECONDS } from "./story.js";

const MESH = "#5B4A96";
const CASE = { width: 44, height: 50, foot: 3, radius: 5, base: 7 } as const;
const LEFT = SHELF.axis(0) - CASE.width / 2;
const TOP = SHELF.floor - CASE.foot - CASE.height;
const BUTTON = { x: LEFT + 12, y: TOP + 11, radius: 5.8 } as const;
const SOCKET = { x: LEFT + 31, rows: [TOP + 7.4, TOP + 14.6], width: 12, height: 4.6 } as const;
/** Slots for the air under the button and the sockets, inside the same margins on both sides. */
const GRILLE = { x: LEFT + 6, y: TOP + 21.5, width: CASE.width - 12, height: 18, slots: 6, slot: 2.2 } as const;

/** The pad is plugged in here. */
export const PORT = { x: SOCKET.x, y: SOCKET.rows[1] } as const;

/**
 * A small computer under the first monitor. The sign on its button breathes slowly, the only thing here that never
 * rests.
 */
export function drawComputer(context: SceneContext): string {
  const breath = breathe(context.motion, { seconds: LOOP_SECONDS / 5 });
  const { radius, base, width, height, foot } = CASE;
  const step = (GRILLE.width - GRILLE.slot) / (GRILLE.slots + 1);
  return group([
    ...[LEFT + 6, LEFT + width - 14].map((x) => rect(x, SHELF.floor - foot, 8, foot, PLASTIC.dark)),
    rect(LEFT, TOP, width, height, PLASTIC.shade, radius),
    path(
      `M${LEFT} ${TOP + height - base}V${TOP + radius}q0 ${-radius} ${radius} ${-radius}` +
        `h${width - radius * 2}q${radius} 0 ${radius} ${radius}v${height - base - radius}z`,
      PLASTIC.shell,
    ),
    circle(BUTTON.x, BUTTON.y, BUTTON.radius, PLASTIC.dark),
    stroke(
      `M${BUTTON.x - 1.8} ${BUTTON.y - 1.6}a2.7 2.7 0 1 0 3.6 0M${BUTTON.x} ${BUTTON.y - 3.1}v2.7`,
      PALETTE.green,
      1.4,
      { class: breath },
    ),
    ...SOCKET.rows.map((y) =>
      rect(SOCKET.x - SOCKET.width / 2, y - SOCKET.height / 2, SOCKET.width, SOCKET.height, PLASTIC.dark, 1.2),
    ),
    rect(SOCKET.x - 3.4, SOCKET.rows[0] - 0.8, 6.8, 1.6, MESH, 0.6),
    rect(GRILLE.x, GRILLE.y, GRILLE.width, GRILLE.height, PLASTIC.dark, 2),
    ...Array.from({ length: GRILLE.slots }, (_, n) =>
      rect(GRILLE.x + step * (n + 1), GRILLE.y + 2.8, GRILLE.slot, GRILLE.height - 5.6, MESH, 1.1),
    ),
  ]);
}
