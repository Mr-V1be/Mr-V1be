/**
 * Geometry of the house for a wide page and for a phone. Every floor is a separate image; the images are stacked
 * without gaps, and the cut always runs through the middle of a slab, so no picture ends exactly on a visible edge.
 */
export const LAYOUT_NAMES = ["desktop", "phone"] as const;
export type LayoutName = (typeof LAYOUT_NAMES)[number];

/** Scenes are drawn once, in this space, and scaled into every layout. y = height is the floor things stand on. */
export const SCENE = { width: 392, height: 242 } as const;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A stretch along one axis. */
export interface Extent {
  readonly from: number;
  readonly to: number;
}

export interface Rect extends Point {
  readonly width: number;
  readonly height: number;
}

/**
 * The socket on the wall of a room: the plate and the body stick out of the wall by `plate + body`, never up to the
 * scene.
 */
export interface OutletSize {
  readonly plate: number;
  readonly body: number;
  readonly height: number;
}

export interface RoofSize {
  /** From the top of the image to the top of the first slab. */
  readonly height: number;
  /** The cornice: its thickness and how far it stands out of the walls. */
  readonly cap: number;
  readonly overhang: number;
  readonly small: number;
  readonly smallBaseline: number;
  /** Lines the headline is split into. */
  readonly lines: 1 | 2;
  readonly sign: number;
  /** From the baseline of the last line down to the cornice: tails of letters hang here without touching anything. */
  readonly truss: number;
}

export interface EntranceSize {
  /** From the edges of the button's own image to the button. */
  readonly margin: number;
  /** Concrete above and below the button. */
  readonly pad: number;
  readonly button: number;
  readonly soil: number;
  readonly label: number;
  readonly icon: number;
  readonly place: "row" | "tile";
}

export interface Layout {
  readonly name: LayoutName;
  /** Heights of the images are multiples of four in this width, so 125 % and 150 % screens cut them on whole pixels. */
  readonly width: number;
  /** Outer edges of the walls. */
  readonly left: number;
  readonly right: number;
  readonly wall: number;
  readonly slab: number;
  /** How far the edge of every slab stands out of the outer walls. */
  readonly ledge: number;
  readonly shaft: {
    readonly width: number;
    readonly pipe: number;
    readonly outlet: OutletSize;
    /**
     * A phone has room for a socket only on the last floor; in the other rooms the branch of the pipe ends in the wall.
     */
    readonly socketInEveryRoom: boolean;
  };
  /** Clear height between slabs, with the floor strip. */
  readonly room: { readonly height: number; readonly floor: number };
  readonly text: {
    readonly x: number;
    readonly title: number;
    readonly line: number;
    readonly leading: number;
    readonly place: "middle" | "top";
    readonly top: number;
  };
  readonly scene: { readonly scale: number; readonly inset: number };
  readonly roof: RoofSize;
  readonly entrance: EntranceSize;
}

export const LAYOUTS: Readonly<Record<LayoutName, Layout>> = {
  desktop: {
    name: "desktop",
    width: 846,
    left: 14,
    right: 832,
    wall: 10,
    slab: 10,
    ledge: 4,
    shaft: { width: 74, pipe: 6, outlet: { plate: 2, body: 4, height: 32 }, socketInEveryRoom: true },
    room: { height: 262, floor: 20 },
    text: { x: 22, title: 31, line: 16, leading: 22, place: "middle", top: 0 },
    scene: { scale: 1, inset: 22 },
    roof: { height: 231, cap: 10, overhang: 8, small: 19, smallBaseline: 35, lines: 1, sign: 74.2, truss: 40 },
    entrance: { margin: 20, pad: 22, button: 62, soil: 53, label: 20, icon: 22, place: "row" },
  },
  phone: {
    name: "phone",
    width: 390,
    left: 6,
    right: 384,
    wall: 7,
    slab: 8,
    ledge: 3,
    shaft: { width: 20, pipe: 6, outlet: { plate: 2, body: 3.5, height: 24 }, socketInEveryRoom: false },
    room: { height: 326, floor: 16 },
    text: { x: 7.56, title: 28, line: 17.5, leading: 23, place: "top", top: 38 },
    scene: { scale: 0.82, inset: 8 },
    roof: { height: 268, cap: 9, overhang: 6, small: 16, smallBaseline: 36, lines: 2, sign: 65, truss: 36 },
    entrance: { margin: 7, pad: 14, button: 96, soil: 44, label: 17.5, icon: 30, place: "tile" },
  },
};

/** The room on the floor's own image; the image spans one room and half a slab on both sides. */
export function roomRect(layout: Layout): Rect {
  const x = layout.left + layout.wall;
  return { x, y: layout.slab / 2, width: shaftRect(layout).x - layout.wall - x, height: layout.room.height };
}

export function shaftRect(layout: Layout): Rect {
  return {
    x: layout.right - layout.wall - layout.shaft.width,
    y: layout.slab / 2,
    width: layout.shaft.width,
    height: layout.room.height,
  };
}

/** From the left edge of the texts in the rooms to its mirror image: the top of the page keeps to the same lines. */
export function textColumn(layout: Layout): Extent {
  const from = roomRect(layout).x + layout.text.x;
  return { from, to: layout.width - from };
}

export function floorHeight(layout: Layout): number {
  return layout.room.height + layout.slab;
}

/** Where the scene's own space lands on the floor's image. */
export function sceneOrigin(layout: Layout): Point {
  const room = roomRect(layout);
  return {
    x: room.x + room.width - layout.scene.inset - SCENE.width * layout.scene.scale,
    y: room.y + room.height - layout.room.floor - SCENE.height * layout.scene.scale,
  };
}

/** Where a point of the image is in the scene's own space. */
export function pointInScene(layout: Layout, { x, y }: Point): Point {
  const origin = sceneOrigin(layout);
  const { scale } = layout.scene;
  return { x: (x - origin.x) / scale, y: (y - origin.y) / scale };
}

/** The same for a box, such as the room or a socket. */
export function boxInScene(layout: Layout, box: Rect): Rect {
  const { scale } = layout.scene;
  return { ...pointInScene(layout, box), width: box.width / scale, height: box.height / scale };
}

/**
 * Where the branch of the pipe comes into the room of a floor, on the floor's image: the mouth of its socket or the
 * wall itself.
 */
export function branchEnd(layout: Layout): Point {
  const room = roomRect(layout);
  const { outlet, socketInEveryRoom } = layout.shaft;
  const reach = socketInEveryRoom ? outlet.plate + outlet.body : 0;
  return { x: room.x + room.width - reach, y: room.y + room.height / 2 };
}
