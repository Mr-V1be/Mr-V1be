import { SCREEN } from "../frame.js";
import { ring } from "../../../kit/outlines.js";
import { plate, textLines, type Marks, type TextLine } from "../ink.js";
import { PICTURE } from "./plan.js";

const HEADER = PICTURE.y;
const PANEL = { left: 270, right: 374, width: 104 } as const;
export const OPTIONS = { y: 43, step: 18, height: 16 } as const;

/** What is the same on every screen: the borders, four colours to choose from and the button under the price. */
function shared(names: readonly number[]): { readonly frame: readonly string[]; readonly names: readonly TextLine[] } {
  const { left, right, width } = PANEL;
  const { y, step, height } = OPTIONS;
  const options = names.flatMap((_, index) => [
    plate(left, y + index * step, width, height, 3),
    ring(277.3, y + index * step + 8, 3),
    plate(285, y + index * step + 3.3, 9.4, 9.4, 1.7),
  ]);
  return {
    frame: [
      `M0 ${HEADER}H${SCREEN.width}M${PICTURE.width} ${HEADER}V${SCREEN.height}M${left} 121.3H${right}`,
      ...options,
      plate(left, 155, width, 16, 1.7),
    ],
    names: names.map((end, index): TextLine => [299, end, y + index * step + 8]),
  };
}

export function widePanel(): Marks {
  const { frame, names } = shared([323, 314, 312, 310]);
  const menu: readonly TextLine[] = [
    [13, 41.7, 10.7],
    [51, 81.3, 10.7],
    [90.7, 134, 10.7],
    [143.3, 169.3, 10.7],
    [178.7, 197, 10.7],
    [206.3, 225.3, 10.7],
  ];
  return {
    title: textLines([
      [271.5, 304.8, 33.4],
      [271.5, 307.5, 140.9],
    ]),
    frame: [
      ...frame,
      "M51 15.2H81.3M286.5 9.8l1.7 1.7l1.7-1.7M297.4 161.8l5.6-2.2l-2.2 5.8l-1.3-2.5z",
      plate(253, 3, 43, 15, 1.7),
      ring(306, 10.4, 2.8),
      plate(316, 3, 58, 15, 1.7),
    ],
    text: textLines([
      ...menu,
      [258.3, 277, 10.4],
      [326.8, 363.2, 10.4],
      ...names,
      [270, 309.3, 129],
      [353.3, 374, 129],
      [349.7, 374, 140],
      [306.3, 346.3, 162.7],
    ]),
  };
}

export function compactPanel(): Marks {
  const { frame, names } = shared([338.7, 325, 321.7, 318.7]);
  return {
    title: textLines([
      [271.5, 315.8, 33.6],
      [271.5, 321.8, 143.8],
    ]),
    frame: [...frame, "M84 18H144M280.2 162.6l8.2-3.3l-3.3 8.3l-1.8-3.7z", plate(291, 3, 83, 15, 2.3)],
    text: textLines([
      [13, 70.7, 10.3],
      [84, 144, 10.3],
      [157.3, 243.3, 10.3],
      [299.5, 365.5, 10.3],
      ...names,
      [270, 348, 128],
      [293.3, 363.3, 162.7],
    ]),
  };
}
