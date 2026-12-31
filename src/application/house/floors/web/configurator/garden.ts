import { el } from "../../../../svg-markup.js";
import { square } from "../../../kit/outlines.js";
import { reuse } from "../../../kit/reuse.js";
import type { SceneContext } from "../../../kit/scene.js";
import { box, group, path, rect } from "../../../kit/shapes.js";
import { AXIS, LEVEL, PICTURE, SLAB, STEPS } from "./plan.js";

const COLOR = {
  sky: "#DDE7E4",
  far: "#C5D5CD",
  near: "#9AB6A8",
  hedge: "#5F8670",
  hedgeTop: "#739A83",
  lawn: "#94B580",
  mown: "#8BAD77",
  slab: "#E4DDCE",
} as const;
const HEDGE = { y: 135, top: 2 } as const;
/** One flat spruce for both rows: equal tiers, each wider than the one above. Its foot is always behind the hedge. */
const SPRUCE = { tiers: 8, tier: 15, widen: 1.6, first: 3.4, notch: 0.62 } as const;
/**
 * Tops of the trees from the axis outwards; both sides are the same, and whole trees end before the edge of the
 * picture.
 */
const NEAR = { step: 23, tops: [34, 43, 37, 46, 40, 52] } as const;
const FAR = { step: 23, tops: [30, 36, 28, 35, 41] } as const;

function spruce(): string {
  const { tiers, tier, widen, first, notch } = SPRUCE;
  const side = Array.from({ length: tiers }, (_, index) => {
    const half = first + index * widen;
    const y = (index + 1) * tier;
    return [
      [half, y],
      [half * notch, y - 1.4],
    ] as const;
  }).flat();
  const point =
    (sign: 1 | -1) =>
    ([x, y]: readonly [number, number]) =>
      `L${x * sign} ${y}`;
  return `M0 0${side.map(point(1)).join("")}${side.toReversed().map(point(-1)).join("")}z`;
}

/** A calm flat view: sky, two rows of spruces, a hedge, a mown lawn and a straight path to the steps. */
export function drawGarden(context: SceneContext): readonly string[] {
  const { x, width, height, y } = PICTURE;
  const bottom = y + height;
  const slabs = Array.from({ length: SLAB.count }, (_, index) => LEVEL.ground + SLAB.step * index);
  const tree = reuse(context, el("path", { d: spruce() }));
  const row = (tops: readonly number[], offset: (index: number) => number, fill: string) =>
    group(
      tops.flatMap((top, index) =>
        [...new Set([-offset(index), offset(index)])].map((side) => tree({ x: AXIS + side, y: top })),
      ),
      { fill },
    );
  return [
    box(PICTURE, COLOR.sky),
    row(FAR.tops, (index) => FAR.step * (index + 0.5), COLOR.far),
    row(NEAR.tops, (index) => NEAR.step * index, COLOR.near),
    rect(x, HEDGE.y, width, LEVEL.ground - HEDGE.y, COLOR.hedge),
    rect(x, HEDGE.y, width, HEDGE.top, COLOR.hedgeTop),
    rect(x, LEVEL.ground, width, bottom - LEVEL.ground, COLOR.lawn),
    path(
      slabs
        .filter((_, index) => index % 2 === 1)
        .map((top) => square({ x, y: top, width, height: SLAB.step }))
        .join(""),
      COLOR.mown,
    ),
    path(
      slabs
        .map((top) => square({ x: STEPS.x, y: top + SLAB.gap, width: STEPS.width, height: SLAB.step - SLAB.gap }))
        .join(""),
      COLOR.slab,
    ),
  ];
}
