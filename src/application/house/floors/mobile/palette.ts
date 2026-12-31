import { PALETTE } from "../../kit/palette.js";

/** Shared by the bot, the Mini App and the calendar of the salon: one business on three screens. */
export const SALON = {
  orange: PALETTE.orange,
  onOrange: PALETTE.onOrange,
  peach: "#FFE3CF",
  done: PALETTE.green,
} as const;
/** The master who does the haircut, on the confirmation and in the calendar. */
export const MASTER = "EC";
