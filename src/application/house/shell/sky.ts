import type { ImageCanvas } from "../kit/image-canvas.js";
import { rounded } from "../kit/outlines.js";
import { circle, group, path } from "../kit/shapes.js";
import { HIDDEN, SHOWN, shift, zoom } from "../kit/states.js";
import { Timeline } from "../kit/timeline.js";
import type { LayoutName } from "../layout.js";

const PANEL_RADIUS = 24;
const STAR = "#FFF1CF";
const MOON = {
  disc: "#F6E7BE",
  crater: "#DDCB9C",
  radius: 17,
  craters: [
    [-5, -5, 4],
    [6, 1, 3],
    [-3, 7, 2.4],
  ],
} as const;
/** By day the sun rises right behind the sign, on the axis of the house: a disc and two rings of its light. */
const SUNRISE = {
  rings: [
    { color: "#FFF3DD", radius: { desktop: 194, phone: 174 } },
    { color: "#FFE8C2", radius: { desktop: 152, phone: 132 } },
    { color: "#FFD99A", radius: { desktop: 110, phone: 90 } },
  ],
  grow: 1.035,
  seconds: 14,
  step: 1.6,
  under: 5,
} as const;
const COMET = { length: 34, seconds: 18, starts: 3.6, bright: 3.87, dims: 4.41, gone: 4.68 } as const;

type Point = readonly [x: number, y: number];

interface NightPlan {
  readonly moon: Point;
  readonly stars: readonly (readonly [x: number, y: number, radius: number])[];
  readonly comet: { readonly from: Point; readonly by: Point };
}

const NIGHTS: Readonly<Record<LayoutName, NightPlan>> = {
  desktop: {
    moon: [423, 46],
    stars: [
      [34, 72, 1.6],
      [96, 98, 1.1],
      [150, 66, 1.3],
      [262, 26, 1.2],
      [352, 92, 1.6],
      [330, 40, 1],
      [486, 30, 1.2],
      [510, 88, 1.4],
      [604, 74, 1.1],
      [676, 96, 1.5],
      [742, 70, 1.2],
      [800, 96, 1],
    ],
    comet: { from: [196, 58], by: [120, 34] },
  },
  phone: {
    moon: [195, 77],
    stars: [
      [30, 82, 1.3],
      [58, 62, 1],
      [104, 90, 1.1],
      [150, 66, 1.3],
      [232, 90, 1],
      [262, 66, 1.4],
      [308, 86, 1.1],
      [356, 70, 1.2],
    ],
    comet: { from: [84, 64], by: [62, 18] },
  },
};

export interface SkyPlace {
  /** Top of the cornice: what rises, rises from behind it. */
  readonly deck: number;
  /** Lower edge of the panel, covered by the cornice. */
  readonly bottom: number;
}

/** The sky lies on the page itself; on a phone it is a panel, because there the page may have the opposite color. */
export function drawSky(canvas: ImageCanvas, { deck, bottom }: SkyPlace): string[] {
  const panel = canvas.layout === "phone" ? [drawPanel(canvas, bottom)] : [];
  return [
    ...panel,
    ...(canvas.theme === "dark" ? drawNight(canvas, NIGHTS[canvas.layout]) : drawSunrise(canvas, deck)),
  ];
}

function drawPanel({ geometry, tokens }: ImageCanvas, bottom: number): string {
  return path(
    rounded({ x: 0, y: 0, width: geometry.width, height: bottom }, [PANEL_RADIUS, PANEL_RADIUS, 0, 0]),
    tokens.sky,
  );
}

function drawNight(canvas: ImageCanvas, { moon: [x, y], stars, comet }: NightPlan): string[] {
  return [
    group(
      stars.map(([sx, sy, radius]) => circle(sx, sy, radius, STAR)),
      { opacity: 0.8 },
    ),
    drawComet(canvas, comet),
    circle(x, y, MOON.radius, MOON.disc),
    ...MOON.craters.map(([dx, dy, radius]) => circle(x + dx, y + dy, radius, MOON.crater)),
  ];
}

/** The rings breathe one after another; they grow from under the cornice, so their lower edge never shows. */
function drawSunrise({ geometry, layout, motion }: ImageCanvas, deck: number): string[] {
  const x = geometry.width / 2;
  const base = deck + SUNRISE.under;
  return SUNRISE.rings.map(({ color, radius: { [layout]: radius } }, index) => {
    const breath = motion.loop(
      { 0: zoom(1), 50: zoom(SUNRISE.grow), 100: zoom(1) },
      { seconds: SUNRISE.seconds, delay: -SUNRISE.step * index },
    );
    return path(`M${x - radius} ${base}V${deck}A${radius} ${radius} 0 0 1 ${x + radius} ${deck}V${base}Z`, color, {
      class: breath,
    });
  });
}

/** A falling star crosses an empty part of the sky once in a loop. */
function drawComet(canvas: ImageCanvas, { from: [x, y], by: [dx, dy] }: NightPlan["comet"]): string {
  const at = (share: number) => shift(dx * share, dy * share);
  const fly = new Timeline(canvas.motion, { seconds: COMET.seconds, easing: "linear" }).play([
    [COMET.starts, `${at(0)};${HIDDEN}`],
    [COMET.bright, `${at(0.25)};${SHOWN}`],
    [COMET.dims, `${at(0.8)};${SHOWN}`],
    [COMET.gone, `${at(1)};${HIDDEN}`],
  ]);
  const length = Math.hypot(dx, dy);
  const [ux, uy] = [(dx / length) * COMET.length, (dy / length) * COMET.length];
  const [nx, ny] = [(-dy / length) * 1.3, (dx / length) * 1.3];
  return path(`M${x - ux} ${y - uy}L${x + nx} ${y + ny}A1.3 1.3 0 0 0 ${x - nx} ${y - ny}Z`, STAR, {
    opacity: 0,
    class: fly,
  });
}
