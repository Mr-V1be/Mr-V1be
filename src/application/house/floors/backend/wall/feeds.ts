import type { Pipe } from "../../../../../domain/theme.js";
import type { SceneContext } from "../../../kit/scene.js";
import { drawPlug, type Plug } from "../../../kit/plug.js";
import { rect } from "../../../kit/shapes.js";
import type { Span } from "../../../kit/timeline.js";
import { COLUMN, columnX } from "../grid.js";
import type { Point } from "../marks.js";
import { TONE } from "../palette.js";
import { layRoute } from "../route.js";
import type { Signal } from "../spark.js";
import { BEAT, meeting } from "../story.js";
import { CABLE, CLIPS, ENTRY, rackMiddle, RACK_ENTRY, TRACK, type WallSpan } from "./cable.js";

/** A light fades while it goes under the plug. */
const FADE = 5;
const RACK_SIDE = columnX("network") + COLUMN.width;
/** From the side of the rack to the middle of the nearest wire. */
const CLEARANCE = 4;
const CLIP = { height: 4, reach: 3.2, above: 14 } as const;

/** A wire from the network rack to a socket of the shaft. */
export interface Feed {
  readonly pipe: Pipe;
  /** Corners of the wire from the rack to its plug. */
  readonly points: readonly Point[];
  readonly bends: readonly number[];
  /** Where the wire hangs on the wall. */
  readonly x: number;
  /** Second at which a light sets off up the pipe from the socket. */
  readonly departs: number | undefined;
  readonly plug: Plug;
}

/** Wires bend around common centres on their way to the wall, so the distance between them never changes. */
export function layFeeds({ ports }: WallSpan): readonly Feed[] {
  return ports.map(({ socket, pipe, departs }, index) => {
    const outer = (ports.length - 1 - index) * CABLE.pitch;
    const entry = rackMiddle("network") + ENTRY + index * CABLE.pitch;
    const x = RACK_SIDE + CLEARANCE + outer;
    const y = socket.y + socket.height / 2;
    const plug = drawPlug({ x: socket.x, y, pipe });
    const track = TRACK.lower - outer;
    const bend = CABLE.bend + outer;
    if (x + CABLE.tightBend > plug.back)
      throw new Error("The wires need more room between the network rack and the sockets");
    return {
      pipe,
      points: [
        [entry, RACK_ENTRY],
        [entry, track],
        [x, track],
        [x, y],
        [plug.middle, y],
      ],
      bends: [bend, bend, CABLE.tightBend],
      x,
      departs,
      plug,
    };
  });
}

/**
 * The request comes by the first wire, the answer leaves by the last one; the wire between them reports a finished
 * backup. A single wire carries all three, and its report does not wait for a light in the pipe: that would reach into
 * the next loop.
 */
export function feedSignals(context: SceneContext, feeds: readonly Feed[]): readonly Signal[] {
  const [first, last] = [feeds[0], feeds.at(-1)];
  if (first === undefined || last === undefined) return [];
  const along = ({ points, bends, pipe }: Feed, span: Span): Signal => ({
    route: layRoute(points, bends),
    color: pipe.tube,
    span,
    fade: FADE,
  });
  const out = (feed: Feed, span: Span) =>
    along(feed, feed.departs === undefined ? span : meeting(context, span, feed.departs));
  return [
    along({ ...first, points: first.points.toReversed(), bends: first.bends.toReversed() }, BEAT.request),
    out(last, BEAT.leave),
    ...(feeds.length === 1 ? [along(first, BEAT.report)] : feeds.slice(1, -1).map((feed) => out(feed, BEAT.report))),
  ];
}

/** Every clip holds all wires at once. */
export function drawFeedClips(feeds: readonly Feed[], { ports }: WallSpan): readonly string[] {
  const xs = feeds.map(({ x }) => x);
  const [from, to] = [Math.min(...xs) - CLIP.reach, Math.max(...xs) + CLIP.reach];
  const lowest = Math.min(...ports.map(({ socket }) => socket.y)) - CLIP.above;
  return CLIPS.filter((y) => y < lowest).map((y) =>
    rect(from, y - CLIP.height / 2, to - from, CLIP.height, TONE.frame, 1),
  );
}
