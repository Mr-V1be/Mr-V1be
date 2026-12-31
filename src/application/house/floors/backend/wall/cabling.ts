import type { SceneContext } from "../../../kit/scene.js";
import { FLAT_ENDS, rect, stroke } from "../../../kit/shapes.js";
import { COLUMN, columnX, FRAME, RACK_TOP, type ColumnName } from "../grid.js";
import { cells, type Point } from "../marks.js";
import { TONE, linesOf } from "../palette.js";
import { layRoute } from "../route.js";
import { drawSpark, type Signal } from "../spark.js";
import { BEAT } from "../story.js";
import { CABLE, CLIPS, COVERED, ENTRY, rackMiddle, RACK_ENTRY, TRACK, type WallSpan } from "./cable.js";
import { drawFeedClips, feedSignals, layFeeds } from "./feeds.js";

const RAIL = { y: 16.4, height: 6, slot: 6, step: 12 } as const;
const CLAMP = { width: 5, y: 1.5 } as const;
const GLAND = { width: 8, height: 4 } as const;
const ROD = 3;
/** The backup line goes down in the gap between the low cabinet and the disks and enters the tape recorder. */
const DROP = { x: columnX("storage") - COLUMN.gap / 2, y: 221, clip: 8 } as const;

/**
 * The pair between two neighbours: the request goes to the left, the answer comes back above it around the same
 * centres.
 */
function layPair(
  left: ColumnName,
  right: ColumnName,
): { readonly request: readonly Point[]; readonly answer: readonly Point[] } {
  const [from, to] = [rackMiddle(left) + ENTRY, rackMiddle(right) - ENTRY];
  const arch = (outer: number, track: number): readonly Point[] => [
    [from - outer, RACK_ENTRY],
    [from - outer, track],
    [to + outer, track],
    [to + outer, RACK_ENTRY],
  ];
  return { request: arch(0, TRACK.lower).toReversed(), answer: arch(CABLE.pitch, TRACK.middle) };
}

/** The lines between the racks: the disks are reached only through the servers. */
function layLines({ tokens }: SceneContext): readonly Signal[] {
  const { request, answer, backup } = linesOf(tokens);
  const outer = CABLE.bend + CABLE.pitch;
  const front = layPair("compute", "network");
  const back = layPair("storage", "compute");
  const copyX = rackMiddle("storage") - ENTRY;
  const copyEnd = columnX("backup") + COLUMN.width - COVERED;
  return [
    { route: layRoute(front.request, [CABLE.bend, CABLE.bend]), color: request.tube, span: BEAT.toCompute },
    { route: layRoute(back.request, [CABLE.bend, CABLE.bend]), color: request.tube, span: BEAT.toStorage },
    { route: layRoute(back.answer, [outer, outer]), color: answer.tube, span: BEAT.fromStorage },
    { route: layRoute(front.answer, [outer, outer]), color: answer.tube, span: BEAT.fromCompute },
    {
      route: layRoute(
        [
          [copyX, RACK_ENTRY],
          [copyX, TRACK.lower],
          [DROP.x, TRACK.lower],
          [DROP.x, DROP.y],
          [copyEnd, DROP.y],
        ],
        [CABLE.bend, CABLE.bend, CABLE.tightBend],
      ),
      color: backup.tube,
      span: BEAT.copy,
    },
  ];
}

/** Clamps stand over the posts of the racks and go on with the same step along the empty wall. */
function clampXs(wall: WallSpan): readonly number[] {
  const step = COLUMN.width + COLUMN.gap;
  const first = Math.ceil((wall.left - COLUMN.width) / step);
  return Array.from({ length: COLUMN.count - first }, (_, index) => (first + index) * step)
    .flatMap((x) => [x + FRAME.face, x + COLUMN.width - FRAME.face])
    .filter((x) => x > wall.left + CLAMP.width * 2);
}

/** One gland for a whole bundle of cables. */
function drawGland(from: number, cables = 1): string {
  return rect(
    from - GLAND.width / 2,
    RACK_TOP - GLAND.height,
    (cables - 1) * CABLE.pitch + GLAND.width,
    GLAND.height + 2,
    TONE.frameDark,
    1.5,
  );
}

/** The tray under the ceiling: it reaches both side walls and also stands on the racks. */
function drawTray(wall: WallSpan, clamps: readonly number[]): readonly string[] {
  const width = wall.right - wall.left;
  const slots = Array.from({ length: Math.floor(width / RAIL.step) }, (_, index): Point => [
    wall.right - (index + 1) * RAIL.step + (RAIL.step - RAIL.slot) / 2,
    RAIL.y + 2,
  ]);
  return [
    ...clamps.filter((x) => x > 0).map((x) => rect(x - ROD / 2, RAIL.y, ROD, RACK_TOP - RAIL.y + 1, TONE.trayDark)),
    ...Object.values(TRACK).map((y) => rect(wall.left, y - CABLE.width / 2, width, CABLE.width, TONE.cable)),
    rect(wall.left, RAIL.y, width, RAIL.height, TONE.tray),
    cells(slots, RAIL.slot, 2, TONE.trayDark),
    ...[wall.left, wall.right - CLAMP.width].map((x) =>
      rect(x, CLAMP.y, CLAMP.width, RAIL.y + RAIL.height - CLAMP.y + 2, TONE.frame, 1.5),
    ),
  ];
}

/** All cables of the room: between the racks along the tray, and from the network rack to the sockets of the house. */
export function drawCabling(context: SceneContext, wall: WallSpan): readonly string[] {
  const lines = layLines(context);
  const feeds = layFeeds(wall);
  const clamps = clampXs(wall);
  return [
    ...drawTray(wall, clamps),
    ...lines.map(({ route, color }) => stroke(route.d, color, CABLE.width, FLAT_ENDS)),
    ...feeds.map(({ points, bends, pipe }) => stroke(layRoute(points, bends).d, pipe.tube, CABLE.width, FLAT_ENDS)),
    ...[...lines, ...feedSignals(context, feeds)].map((signal) => drawSpark(context, signal)),
    ...clamps.map((x) =>
      rect(x - CLAMP.width / 2, CLAMP.y, CLAMP.width, RAIL.y + RAIL.height - CLAMP.y, TONE.frame, 1.5),
    ),
    drawGland(rackMiddle("storage") - ENTRY),
    ...(["storage", "compute"] as const).map((rack) => drawGland(rackMiddle(rack) + ENTRY - CABLE.pitch, 2)),
    ...(["compute", "network"] as const).map((rack) => drawGland(rackMiddle(rack) - ENTRY, 2)),
    drawGland(rackMiddle("network") + ENTRY, feeds.length),
    ...CLIPS.map((y) => rect(DROP.x - DROP.clip / 2, y - 2, DROP.clip, 4, TONE.frame, 1)),
    ...drawFeedClips(feeds, wall),
    ...feeds.flatMap(({ plug }) => plug.parts),
    rect(columnX("backup") + COLUMN.width - 2, DROP.y - GLAND.width / 2, 4.5, GLAND.width, TONE.frame, 1.5),
  ];
}
