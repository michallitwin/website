import type { Content } from "./content";
import { Grid } from "./pixel/grid";
import { C } from "./pixel/palette";
import {
  BOOKS,
  SHELF,
  bookSpine,
  candlestickFrame,
  envelope,
  hangingPlant,
  hangingRobot,
  plant,
  robot,
  shelf,
  sunlight,
  type BookId,
} from "./pixel/sprites";
import { wallWord } from "./pixel/type";

/**
 * Where everything sits, in art pixels. There are two arrangements of the same wall:
 * "wide" for landscape screens and "tall" for phones. globals.css picks one.
 */
export type Point = { x: number; y: number };
export type Placed = {
  id: string;
  grid: Grid;
  wide: Point;
  tall: Point;
  /** Distance from the wall. Shadows fall 2 right and 1 down per unit of depth. */
  depth: number;
  /** Drawn in one arrangement only. */
  only?: "wide" | "tall";
};
export type Pickable = Placed & { label: string };

const WIDE = { w: 300, shelfTop: 133, shelfX: 8, shelfW: 284 };
const TALL = { w: 180, shelfTop: 182, shelfX: -60, shelfW: 300 };
/** Things stand on the middle of the shelf's top surface, not on its back edge. */
const STAND = 2;

export const BOOK_ORDER: BookId[] = ["about", "projects", "resources", "journey", "now"];

export function buildScene(content: Content) {
  const standing = (grid: Grid, wideX: number, tallX: number) => ({
    grid,
    wide: { x: wideX, y: WIDE.shelfTop + STAND - grid.h },
    tall: { x: tallX, y: TALL.shelfTop + STAND - grid.h },
  });

  let offset = 0;
  const books: Pickable[] = BOOK_ORDER.map((id) => {
    const title = content[id].title;
    const book = { id, label: title, depth: 3, ...standing(bookSpine(id, title), 52 + offset, 5 + offset) };
    offset += BOOKS[id].w;
    return book;
  });
  const letter: Pickable = {
    id: "envelope",
    label: content.site.envelopeLabel,
    depth: 2,
    ...standing(envelope(content.site.envelopeLabel), 186, 134),
  };

  const words = content.site.name.split(/\s+/).map((word) => wallWord(word, C.ink));
  const gap = 8;
  let x = Math.floor((WIDE.w - words.reduce((sum, w) => sum + w.w + gap, -gap)) / 2);
  const lettering: Placed[] = words.map((grid, i) => {
    const placed = { id: `word-${i}`, grid, depth: 1, wide: { x, y: 4 }, tall: { x: 8, y: 4 + i * 36 } };
    x += grid.w + gap;
    return placed;
  });

  const hang = { x: 0, y: TALL.shelfTop + SHELF.surface + SHELF.front };
  const objects: Placed[] = [
    { id: "chart", grid: candlestickFrame(), depth: 1, wide: { x: 188, y: 50 }, tall: { x: 130, y: 96 } },
    { id: "robot", depth: 2, only: "wide", ...standing(robot(), 18, 0) },
    { id: "plant", depth: 2, only: "wide", ...standing(plant(), 240, 0) },
    // On phones the shelf is full, so these two hang from its lower edge instead.
    { id: "hanging-robot", depth: 1, only: "tall", grid: hangingRobot(), wide: hang, tall: { x: 24, y: hang.y - 3 } },
    { id: "hanging-plant", depth: 1, only: "tall", grid: hangingPlant(), wide: hang, tall: { x: 122, y: hang.y } },
  ];

  const footprint = (items: Placed[], at: "wide" | "tall", left: number) =>
    items.map((item) => ({ x: item[at].x - left, w: item.grid.w }));
  const onShelf = [...books, letter];
  const onWideShelf = [...onShelf, ...objects.filter((o) => o.only === "wide")];

  return {
    books,
    envelope: letter,
    lettering,
    objects,
    sunlight: sunlight(),
    shelves: {
      wide: { grid: shelf(WIDE.shelfW, footprint(onWideShelf, "wide", WIDE.shelfX), [34, 244]), x: WIDE.shelfX, y: WIDE.shelfTop },
      tall: { grid: shelf(TALL.shelfW, footprint(onShelf, "tall", TALL.shelfX), []), x: TALL.shelfX, y: TALL.shelfTop },
    },
  };
}
