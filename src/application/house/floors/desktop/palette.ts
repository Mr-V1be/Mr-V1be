import { PALETTE } from "../../kit/palette.js";

/** Shared colors of the house plus the few shades of wood, wall and glass that belong to this room only. */
export const WALL = { base: "#DFCAA3", floor: "#B4966B", baseboard: "#CCB489", steam: PALETTE.cream } as const;
export const WOOD = { top: "#8A5F3A", edge: "#6F4827", leg: "#5C3B20", lit: "#C98F56" } as const;
export const GEAR = { body: PALETTE.ink, side: "#243049", metal: "#3B4863", shine: "#5B6A88" } as const;
export const LIGHT = { bulb: PALETTE.yellow, cone: "#FFEFB8", core: "#FFF6D6", off: PALETTE.cream } as const;
export const MUG = { body: PALETTE.orange, shade: "#D96A22" } as const;

/** The application. Its colors do not follow the theme of the page: the window is dark by day and by night. */
export const UI = {
  title: "#2A3754",
  side: "#17213A",
  main: "#1F2B47",
  status: "#2A3754",
  field: "#1F2B47",
  selected: "#2F3F63",
  track: "#384A73",
  text: "#E8EDF6",
  quiet: "#7F90B5",
  faint: "#50618A",
  awaited: "#34456C",
  progress: PALETTE.orange,
  done: PALETTE.green,
  onDone: "#0B2A1F",
  offline: PALETTE.yellow,
  onOffline: "#2A1C04",
  update: "#2E4F86",
  installed: "#3479D6",
  onUpdate: PALETTE.cream,
} as const;

export const WALLPAPER = { sky: "#33507F", far: "#2B4470", near: "#233A62", icon: "#7F90B5" } as const;

export const PAPER = { page: PALETTE.cream, fold: "#CDBD9C", folder: PALETTE.yellow, folderBack: "#D99A25" } as const;
export const GLYPH = { blue: "#2F78D6", green: "#1F9E70", orange: "#E0661A", red: "#DB4438" } as const;
