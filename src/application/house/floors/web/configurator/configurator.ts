import { group } from "../../../kit/shapes.js";
import { HIDDEN, SHOWN } from "../../../kit/states.js";
import { becomes } from "../../../kit/timeline.js";
import type { Rect } from "../../../layout.js";
import { drawCursor } from "../cursor.js";
import { SCREEN } from "../frame.js";
import { handOver } from "../handover.js";
import { joined, type Marks } from "../ink.js";
import { ACT, changeInAct } from "../story.js";
import type { Work } from "../work.js";
import { plotMarks, sweeps } from "./blueprint.js";
import { drawGarden } from "./garden.js";
import { drawHouse } from "./house.js";
import { OPTIONS, compactPanel, widePanel } from "./panel.js";

/**
 * Two rows of options, the old one and the new one, with a margin of bare panel, so the picture has no visible edge.
 */
const CHOICE: Rect = { x: 268, y: 41, width: 108, height: 38 };
const LARCH_ROW = { x: 336, y: OPTIONS.y + OPTIONS.step + OPTIONS.height / 2 } as const;
const PANEL = "#FBFBF7";
/** The price follows the facade: it changes when the first boards have changed. */
const PRICE_DELAY = 0.4;

interface Page {
  readonly site: string;
  readonly choice: string;
  /** The price of the new facade; the site itself shows the old one in the same place. */
  readonly price: string;
  readonly priceBox: Rect;
  readonly panel: Marks;
}

/**
 * A house on order: the buyer picks another colour, the boards of the facade change one after another and the price
 * follows.
 */
function configurator(page: Page): Work {
  return {
    images: [page.site, page.choice, page.price],
    printed: joined(page.panel, plotMarks()),
    sweeps,
    site: (context, act) => [
      context.picture(page.site, { x: 0, y: 0, width: SCREEN.width, height: SCREEN.height }),
      ...drawGarden(context),
      ...drawHouse(context, act),
      group([context.picture(page.choice, CHOICE)], {
        class: changeInAct(context, act, HIDDEN, [becomes(SHOWN, ACT.reply)], ACT.siteAway),
        opacity: 0,
      }),
      ...handOver(context, act, page.priceBox, PANEL, ACT.reply + PRICE_DELAY, [
        context.picture(page.price, page.priceBox),
      ]),
      drawCursor(context, act, { x: 318, y: SCREEN.height + 4 }, LARCH_ROW),
    ],
  };
}

export const wideConfigurator = configurator({
  site: "web-configurator.webp",
  choice: "web-configurator-option.webp",
  price: "web-configurator-price.webp",
  priceBox: { x: 268, y: 133, width: 46, height: 14 },
  panel: widePanel(),
});

/** The same page on a phone: larger words and fewer of them. */
export const compactConfigurator = configurator({
  site: "web-compact-configurator.webp",
  choice: "web-compact-configurator-option.webp",
  price: "web-compact-configurator-price.webp",
  priceBox: { x: 268, y: 135, width: 60, height: 17 },
  panel: compactPanel(),
});
