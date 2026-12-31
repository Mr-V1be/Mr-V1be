import type { SceneContext } from "../../../kit/scene.js";
import { inSceneSpace } from "../../../kit/scene-space.js";
import { FLAT_ENDS, rect } from "../../../kit/shapes.js";
import { SCENE, boxInScene, type Rect } from "../../../layout.js";
import { sourcePorts } from "../../../shell/shaft.js";
import { COLUMN, columnX } from "../grid.js";
import { lines, type Point } from "../marks.js";
import { TONE } from "../palette.js";
import type { WallSpan } from "./cable.js";
import { drawCabling } from "./cabling.js";

/** Three tiles take one step of the racks, so the seams stand evenly under every rack and between them. */
const TILE = { width: (COLUMN.width + COLUMN.gap) / 3, height: 15, rows: 2, seam: 1.4, edge: 3 } as const;
const SEAM_ORIGIN = columnX("storage") - COLUMN.gap / 2;

/** Two rows of tiles along the floor, below every text. */
function drawTiles(wall: WallSpan): readonly string[] {
  const top = SCENE.height - TILE.rows * TILE.height;
  const width = wall.right - wall.left;
  const seams = Array.from({ length: TILE.rows }, (_, row) => {
    const y = top + row * TILE.height;
    const shifted = SEAM_ORIGIN + (row % 2 === 0 ? TILE.width / 2 : 0);
    const first = Math.ceil((wall.left - shifted) / TILE.width);
    const last = Math.floor((wall.right - shifted) / TILE.width);
    return Array.from({ length: last - first + 1 }, (_, index): readonly [Point, Point] => {
      const x = shifted + (first + index) * TILE.width;
      return [
        [x, y],
        [x, y + TILE.height],
      ];
    });
  }).flat();
  return [
    rect(wall.left, top, width, SCENE.height - top, TONE.tile),
    lines(
      [
        ...seams,
        [
          [wall.left, top + TILE.height],
          [wall.right, top + TILE.height],
        ],
      ],
      TONE.seam,
      TILE.seam,
      FLAT_ENDS,
    ),
    rect(wall.left, top - TILE.edge, width, TILE.edge, TONE.floor),
  ];
}

/**
 * Everything fixed to the wall. It reaches both side walls, so it is drawn behind the scene but in the scene's own
 * space.
 */
export function drawWall(context: SceneContext, room: Rect): readonly string[] {
  const { geometry } = context;
  const { x: left, width } = boxInScene(geometry, room);
  const ports = sourcePorts(context).map((port) => ({ ...port, socket: boxInScene(geometry, port.socket) }));
  const wall: WallSpan = { left, right: left + width, ports };
  return [inSceneSpace(geometry, [...drawTiles(wall), ...drawCabling(context, wall)])];
}
