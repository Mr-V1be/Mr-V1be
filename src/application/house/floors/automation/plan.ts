import { PALETTE } from "../../kit/palette.js";
import { SCENE } from "../../layout.js";

/**
 * The belt is a stepping one: it carries everything by exactly one pitch, stops, and the machine works while it stands.
 * Every size of the running gear follows from the pitch, so one step always ends in the picture it has started from.
 */
export const PITCH = 78;

/** Rollers stand every half of a pitch, so every place on the belt has a roller or a post under its axis. */
export const ROLLER_GAP = PITCH / 2;

/** Centres of the places where things stand between two steps. The last one is in the archive, off the belt. */
const FIRST = 48;
export const STATION = {
  inlet: FIRST,
  queue: FIRST + PITCH,
  machine: FIRST + PITCH * 2,
  ready: FIRST + PITCH * 3,
  archive: FIRST + PITCH * 4,
} as const;

export const FLOOR = SCENE.height;
/** The surface things ride on. */
export const BELT_TOP = 186;

export const COLOR = {
  ink: "#1D0E09",
  recess: "#130805",
  body: "#2F1710",
  panel: "#44251B",
  seam: "#6E3F2E",
  copper: "#E0905F",
  lug: "#A2603D",
  metal: PALETTE.metal,
  metalDark: "#8E9AAB",
  paper: PALETTE.cream,
  paperDim: "#EFE6D2",
  paperShade: "#DCC7A0",
  paperLine: "#C4AB82",
  screen: PALETTE.ink,
  screenDim: "#24304A",
  green: PALETTE.green,
  greenInk: "#0E3B2C",
  yellow: PALETTE.yellow,
  blue: PALETTE.blue,
  red: PALETTE.red,
} as const;
