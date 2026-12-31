import type { Action } from "../../../domain/profile.js";
import type { ImageCanvas } from "../kit/image-canvas.js";
import { group, path, stroke } from "../kit/shapes.js";
import { fade, shift } from "../kit/states.js";
import { Timeline } from "../kit/timeline.js";

/** Icons are drawn in a box of this size. */
export const ICON_BOX = 24;

type DrawIcon = (canvas: ImageCanvas, ink: string) => string;

/** Once in a loop the paper plane is sent: it leaves up to the right and comes back from below. */
const SEND = { seconds: 14, reach: 8, leaves: 5.6, gone: 6.16, returns: 6.3, back: 7.28 } as const;

export const ICONS: Readonly<Record<Action["icon"], DrawIcon>> = {
  send: ({ motion }, ink) => {
    const { seconds, reach } = SEND;
    const at = (side: 1 | 0 | -1) => `${shift(reach * side, -reach * side)};${fade(side === 0 ? 1 : 0)}`;
    const fly = new Timeline(motion, { seconds }).play([
      [SEND.leaves, at(0)],
      [SEND.gone, at(1)],
      [SEND.returns, at(-1)],
      [SEND.back, at(0)],
    ]);
    return group(
      [
        path("M2.5 11.2L21.5 3.2L18.4 20.4L11.6 15.6L8.4 19.4L7.8 13.6Z", ink, {
          stroke: ink,
          "stroke-width": 1.6,
          "stroke-linejoin": "round",
        }),
      ],
      { class: fly },
    );
  },
  document: (_, ink) => stroke("M5 2.8H14.5L19.5 7.8V21.2H5ZM8.6 12H15.8M8.6 16.4H15.8", ink, 2.2),
};
