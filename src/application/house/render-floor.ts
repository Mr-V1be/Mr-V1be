import { describeSkill, type Skill } from "../../domain/profile.js";
import { drawFloorText, type Status } from "./floor-text.js";
import type { ImageCanvas } from "./kit/image-canvas.js";
import type { FloorScene } from "./kit/scene.js";
import { inSceneSpace } from "./kit/scene-space.js";
import { box, rect } from "./kit/shapes.js";
import { floorHeight, roomRect } from "./layout.js";
import { drawShaft, outletOf } from "./shell/shaft.js";
import { SHELF, drawWalls } from "./shell/walls.js";

export interface FloorInput {
  readonly skill: Skill;
  readonly scene: FloorScene;
  /** From the roof down. */
  readonly index: number;
  readonly status?: Status;
}

export function renderFloor(canvas: ImageCanvas, { skill, scene, index, status }: FloorInput): string {
  const { geometry } = canvas;
  const { palette } = scene;
  const room = roomRect(geometry);
  const basement = scene.basement === true;
  return canvas.render(floorHeight(geometry) + (basement ? SHELF : 0), describeSkill(skill), [
    box(room, palette.wall),
    ...(scene.backdrop?.(canvas, room) ?? []),
    rect(room.x, room.y + room.height - geometry.room.floor, room.width, geometry.room.floor, palette.floor),
    inSceneSpace(geometry, scene.draw(canvas, outletOf(canvas, index))),
    ...drawFloorText(canvas, skill, palette, status),
    ...drawShaft(canvas, index, basement),
    ...drawWalls(canvas, basement),
  ]);
}
