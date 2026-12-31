import type { Motion } from "../../kit/motion.js";
import { group, path, stroke } from "../../kit/shapes.js";
import { fade, shift } from "../../kit/states.js";
import { DESK } from "./desk.js";
import { MUG, WALL } from "./palette.js";

const CUP = { width: 13, height: 14, shade: 3.6 } as const;
const STEAM = { seconds: 5, apart: 5.6, gap: 5, from: 4, climb: 12 } as const;

/** The small living detail of the room: two wisps of steam that rise in turn. */
export function drawMug(motion: Motion, center: number): string {
  const left = center - CUP.width / 2;
  const right = left + CUP.width;
  const top = DESK.top - CUP.height;
  const at = (share: number, opacity: number) => `${shift(0, STEAM.from - STEAM.climb * share)};${fade(opacity)}`;
  const rise = (delay: number) =>
    motion.loop(
      { 0: at(0, 0), 35: at(0.35, 1), 65: at(0.65, 1), 100: at(1, 0) },
      { seconds: STEAM.seconds, delay, easing: "linear" },
    );
  const wisp = (x: number, delay: number) =>
    stroke(`M${x} ${top - STEAM.gap}c-3 -3 3 -5.5 0 -8.5s3 -5.5 0 -8.5`, WALL.steam, 1.6, { class: rise(delay) });
  return group([
    wisp(center - STEAM.apart / 2, 0),
    wisp(center + STEAM.apart / 2, -STEAM.seconds / 2),
    stroke(`M${right - 1} ${top + 3.4}h2q2.8 0 2.8 3.2t-2.8 3.2h-2`, MUG.shade, 2),
    path(`M${left} ${top}h${CUP.width}v${CUP.height - 3}q0 3 -3 3h${-(CUP.width - 6)}q-3 0 -3 -3z`, MUG.body),
    path(`M${right - CUP.shade} ${top}h${CUP.shade}v${CUP.height - 3}q0 3 -3 3h-1.8q1.2 -1.2 1.2 -3z`, MUG.shade),
  ]);
}
