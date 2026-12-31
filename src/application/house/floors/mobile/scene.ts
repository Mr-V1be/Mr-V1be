import { PALETTE } from "../../kit/palette.js";
import type { FloorScene, Outlet, SceneContext } from "../../kit/scene.js";
import { SCENE } from "../../layout.js";
import { booking } from "./booking.js";
import { drawCable } from "./cable.js";
import { chat } from "./chat.js";
import { BODY, drawPhone } from "./device.js";
import { DOCK_TOP, drawBoard, drawSeat, drawSkirting } from "./dock.js";
import { schedule } from "./schedule.js";

const PHONES = [
  { phone: chat, charge: 4 },
  { phone: booking, charge: 2 },
  { phone: schedule, charge: 3 },
] as const;
/** The same distance between the phones; two thirds of it are left at both ends of the dock. */
const SPACE = (SCENE.width - BODY.width * PHONES.length) / (PHONES.length - 1 + 4 / 3);
const EDGE = (SPACE * 2) / 3;

/** Three phones on one charging dock tell how a booking goes from a chat to the calendar of the master. */
function draw(context: SceneContext, outlet: Outlet): readonly string[] {
  const seats = PHONES.map(({ phone, charge }, index) => ({ phone, charge, x: EDGE + index * (BODY.width + SPACE) }));
  return [
    ...drawCable(outlet),
    ...drawBoard(),
    ...seats.map(({ phone, x }) => drawPhone(context, phone, x, DOCK_TOP - BODY.height)),
    ...seats.flatMap(({ x, charge }) => drawSeat(context, { middle: x + BODY.width / 2, charge })),
  ];
}

export const mobile: FloorScene = {
  images: [],
  palette: { wall: "#1D6B6E", floor: "#124A4D", title: PALETTE.cream, line: PALETTE.cream },
  draw,
  backdrop: drawSkirting,
};
