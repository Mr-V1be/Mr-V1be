import { clipped } from "../../kit/clip.js";
import type { SceneContext } from "../../kit/scene.js";
import { circle, group, rect } from "../../kit/shapes.js";

export const SCREEN = { width: 94, height: 203 } as const;
/** From the outer edge of the body to the screen: the metal frame, then the black glass around the picture. */
const FRAME = 1.4;
const BEZEL = 5;
export const BODY = { width: SCREEN.width + BEZEL * 2, height: SCREEN.height + BEZEL * 2 } as const;

const GLASS = "#0A101E";
const BUTTON = { depth: 1.8, radius: 0.9 } as const;

interface SideButton {
  readonly side: "left" | "right";
  readonly y: number;
  readonly height: number;
}

interface DeviceModel {
  readonly frame: string;
  readonly button: string;
  readonly corner: number;
  readonly buttons: readonly SideButton[];
  /** Height of the bar with the clock and the battery. */
  readonly statusBar: number;
  readonly gestureBar: { readonly width: number; readonly bottom: number };
  readonly batteryWidth: number;
  camera(): string;
  battery(right: number, middle: number, ink: string): string;
}

export type Platform = "ios" | "android";
export const STATUS_BAR: Readonly<Record<Platform, number>> = { ios: 13, android: 11 };

/** Corner of the picture; the corners of the body follow from it, so all arcs share one centre. */
export const CORNER: Readonly<Record<Platform, number>> = { ios: 13.5, android: 9 };

const MODELS: Readonly<Record<Platform, DeviceModel>> = {
  ios: {
    frame: "#A9B4C4",
    button: "#7F8B9E",
    corner: CORNER.ios,
    buttons: [
      { side: "left", y: 40, height: 8 },
      { side: "left", y: 55, height: 15 },
      { side: "left", y: 74, height: 15 },
      { side: "right", y: 58, height: 25 },
    ],
    statusBar: STATUS_BAR.ios,
    gestureBar: { width: 32, bottom: 2.6 },
    batteryWidth: 9.2,
    camera: () => rect(SCREEN.width / 2 - 13, 3.2, 26, 7.6, GLASS, 3.8),
    battery: (right, middle, ink) =>
      rect(right - 9.2, middle - 2.1, 8, 4.2, ink, 1.3) + rect(right - 0.8, middle - 0.9, 0.8, 1.8, ink, 0.4),
  },
  android: {
    frame: "#56657C",
    button: "#3D4A5F",
    corner: CORNER.android,
    buttons: [
      { side: "right", y: 48, height: 13 },
      { side: "right", y: 67, height: 27 },
    ],
    statusBar: STATUS_BAR.android,
    gestureBar: { width: 24, bottom: 2.6 },
    batteryWidth: 3.2,
    camera: () => circle(SCREEN.width / 2, 5.8, 2.7, GLASS),
    battery: (right, middle, ink) =>
      rect(right - 3.2, middle - 2.3, 3.2, 5, ink, 0.8) + rect(right - 2.3, middle - 3, 1.4, 0.9, ink, 0.3),
  },
};

/** The clock with the battery and the bar for gestures, in the colour that suits the page. */
export interface SystemBars {
  status(ink: string): string;
  gesture(ink: string): string;
}

export interface Phone {
  readonly platform: Platform;
  /** Draws in the space of the screen, the bars of the system included: only the page knows what goes over what. */
  screen(context: SceneContext, bars: SystemBars): readonly string[];
}

function statusBar(device: DeviceModel, ink: string): string {
  const middle = device.statusBar / 2 + 0.5;
  const right = SCREEN.width - 8;
  const signalLeft = right - device.batteryWidth - 1.4 - 6.3;
  const signal = [0, 1, 2].map((index) => {
    const height = 2 + index * 1.1;
    return rect(signalLeft + index * 2.4, middle + 2.1 - height, 1.5, height, ink, 0.5);
  });
  return group([rect(11, middle - 1.8, 12, 3.6, ink, 1.8), ...signal, device.battery(right, middle, ink)]);
}

function gestureBar({ gestureBar: { width, bottom } }: DeviceModel, ink: string): string {
  return rect((SCREEN.width - width) / 2, SCREEN.height - bottom - 1.8, width, 1.8, ink, 0.9);
}

/** A phone seen strictly from the front; `x` and `y` are the corner of its body. */
export function drawPhone(context: SceneContext, phone: Phone, x: number, y: number): string {
  const device = MODELS[phone.platform];
  const glass = { x: 0, y: 0, width: SCREEN.width, height: SCREEN.height, radius: device.corner };
  const bars: SystemBars = { status: (ink) => statusBar(device, ink), gesture: (ink) => gestureBar(device, ink) };
  const buttons = device.buttons.map(({ side, y: top, height }) =>
    rect(
      side === "left" ? -BUTTON.depth : BODY.width - BUTTON.radius,
      top,
      BUTTON.depth + BUTTON.radius,
      height,
      device.button,
      BUTTON.radius,
    ),
  );
  return group(
    [
      ...buttons,
      rect(0, 0, BODY.width, BODY.height, device.frame, device.corner + BEZEL),
      rect(FRAME, FRAME, BODY.width - FRAME * 2, BODY.height - FRAME * 2, GLASS, device.corner + BEZEL - FRAME),
      group([clipped(context, glass, [...phone.screen(context, bars), device.camera()])], {
        transform: `translate(${BEZEL} ${BEZEL})`,
      }),
    ],
    { transform: `translate(${x} ${y})` },
  );
}
