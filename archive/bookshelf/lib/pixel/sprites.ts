import { Grid } from "./grid";
import { C } from "./palette";
import { blit, blitTurned, smallText, spineText } from "./type";

export type BookId = "about" | "projects" | "resources" | "journey" | "now";

type Cloth = { base: string; light: string; dark: string; foil: string };

const cloth = {
  green: { base: C.green, light: C.greenLight, dark: C.greenDark, foil: C.paper },
  red: { base: C.red, light: C.redLight, dark: C.redDark, foil: C.yellowLight },
  blue: { base: C.blue, light: C.blueLight, dark: C.blueDark, foil: C.paper },
  yellow: { base: C.yellow, light: C.yellowLight, dark: C.yellowDark, foil: C.ink },
  purple: { base: C.purple, light: C.purpleLight, dark: C.purpleDark, foil: C.yellowLight },
} satisfies Record<string, Cloth>;

/** Small foil emblems at the foot of each spine. */
const EMBLEM: Record<BookId, string[]> = {
  // a person
  about: ["...###...", "..#####..", "..#####..", "...###...", ".........", ".#######.", "#########", "#########"],
  // code brackets
  projects: ["..#...#..", ".##...##.", "##.....##", "#.......#", "##.....##", ".##...##.", "..#...#.."],
  // a bookmark
  resources: ["#######", "#######", "#######", "#######", "#######", "###.###", "##...##", "#.....#"],
  // a flag
  journey: ["##.....", "#####..", "#######", "#####..", "##.....", "##.....", "##.....", "##....."],
  // a clock
  now: ["..#####..", ".#.....#.", "#...#...#", "#...#...#", "#...###.#", "#.......#", ".#.....#.", "..#####.."],
};

export const BOOKS: Record<BookId, { w: number; h: number; cloth: Cloth; bands: "double" | "single" | "label" | "ribs" }> = {
  about: { w: 24, h: 68, cloth: cloth.green, bands: "double" },
  projects: { w: 28, h: 85, cloth: cloth.red, bands: "ribs" },
  resources: { w: 26, h: 93, cloth: cloth.blue, bands: "single" },
  journey: { w: 22, h: 78, cloth: cloth.yellow, bands: "double" },
  now: { w: 22, h: 60, cloth: cloth.purple, bands: "label" },
};

export function bookSpine(id: BookId, title: string): Grid {
  const { w, h, cloth: c, bands } = BOOKS[id];
  const g = new Grid(w, h);

  // Flat cloth: lit edge towards the window, shaded edge away from it.
  g.rect(0, 0, w, h, c.base).rect(0, 0, 2, h, c.light).rect(w - 4, 0, 4, h, c.dark).rect(0, 0, w - 4, 1, c.light);
  g.cutCorners(0, 0, w, h, "top");

  const band = (y: number, height: number, color: string) => g.rect(0, y, w, height, color);
  if (bands === "double") {
    band(4, 1, c.foil).rect(0, 6, w, 1, c.foil);
    band(h - 5, 1, c.foil).rect(0, h - 7, w, 1, c.foil);
  } else if (bands === "single") {
    band(4, 2, c.foil);
    band(h - 6, 2, c.foil);
  } else if (bands === "label") {
    band(3, 3, c.dark);
    band(h - 5, 2, c.dark);
  } else {
    // Raised ribs, as on an old binding.
    for (const y of [4, h - 7]) band(y, 1, c.light).rect(0, y + 1, w, 2, c.dark);
  }

  const emblem = EMBLEM[id];
  const faceWidth = w - 2; // centre on the face between the lit and shaded edges
  const emblemY = h - 10 - emblem.length;
  g.stamp(Math.floor((faceWidth - emblem[0].length) / 2), emblemY, emblem, { "#": c.foil });

  const label = spineText(title, c.foil);
  const labelTop = 9;
  const room = emblemY - 3 - labelTop;
  if (label.w > room) {
    throw new Error(`content/${id}.json → title: "${title}" is ${label.w}px long, but the spine only has room for ${room}px`);
  }
  blitTurned(g, label, Math.floor((faceWidth - 9) / 2), labelTop + Math.floor((room - label.w) / 2));
  return g;
}

export function envelope(label: string): Grid {
  const w = 36;
  const h = 26;
  const g = new Grid(w, h);
  g.rect(0, 0, w, h, C.kraft).rect(w - 2, 0, 2, h, C.kraftDark).rect(0, h - 1, w, 1, C.kraftDark);
  // Flap: a V in clean 3:2 pixel steps, with a dim lower edge.
  for (let x = 0; x < w; x++) {
    const depth = Math.min(x, w - 1 - x);
    const y = Math.floor((depth * 2) / 3);
    g.rect(x, 0, 1, y, C.kraftLight);
    g.rect(x, y, 1, 2, C.kraftDark);
  }
  // Wax seal
  g.stamp(14, 7, [".######.", "##oooo##", "#oo..oo#", "#o.##.o#", "#oo##oo#", "#ooooo##", "##oo###.", ".#####.."], {
    "#": C.redDark,
    o: C.red,
    ".": "",
  });
  g.rect(16, 9, 4, 1, C.redLight).rect(16, 10, 1, 2, C.redLight);
  const text = smallText(label, C.ink);
  blit(g, text, Math.floor((w - text.w) / 2), h - 8);
  return g;
}

export function robot(): Grid {
  const g = new Grid(26, 36);
  // antenna
  g.rect(12, 0, 3, 3, C.red).set(12, 0, C.redLight).rect(13, 3, 1, 3, C.steelDark);
  // head
  g.rect(4, 6, 19, 13, C.steel).rect(4, 6, 19, 1, C.steelLight).rect(4, 6, 1, 13, C.steelLight).rect(20, 7, 3, 12, C.steelDark);
  g.cutCorners(4, 6, 19, 13);
  g.rect(2, 10, 2, 5, C.steelDark).rect(23, 10, 2, 5, C.steelDark);
  g.rect(7, 9, 12, 7, C.screen);
  g.rect(9, 11, 2, 2, C.glow).rect(15, 11, 2, 2, C.glow).rect(11, 14, 4, 1, C.glow);
  // neck and body
  g.rect(10, 19, 6, 1, C.steelDark);
  g.rect(6, 20, 15, 11, C.steel).rect(6, 20, 15, 1, C.steelLight).rect(6, 20, 1, 11, C.steelLight).rect(18, 21, 3, 10, C.steelDark);
  g.cutCorners(6, 20, 15, 11);
  g.rect(9, 23, 7, 5, C.paper).rect(10, 26, 1, 1, C.green).rect(12, 25, 1, 2, C.green).rect(14, 24, 1, 3, C.green);
  // arms: the left one waves
  g.rect(3, 22, 3, 2, C.steelDark).rect(2, 18, 2, 5, C.steelDark).rect(1, 16, 4, 2, C.steel).set(1, 15, C.steel).set(4, 15, C.steel);
  g.rect(21, 22, 2, 6, C.steelDark).rect(21, 28, 3, 2, C.steel);
  // legs
  g.rect(8, 31, 3, 3, C.steelDark).rect(15, 31, 3, 3, C.steelDark);
  g.rect(7, 34, 5, 2, C.steel).rect(14, 34, 5, 2, C.steel);
  return g;
}

export function plant(): Grid {
  const g = new Grid(32, 48);
  const { greenLight: l, green: m, greenDark: d } = C;
  g.leaf(15, 36, 3, 20, 3.4, m, d);
  g.leaf(17, 36, 29, 18, 3.4, m, d);
  g.leaf(15, 36, 9, 6, 3.6, l, m);
  g.leaf(17, 36, 23, 5, 3.6, l, m);
  g.leaf(16, 36, 16, 0, 3.4, l, d);
  g.leaf(15, 37, 1, 31, 2.6, l, m);
  g.leaf(17, 37, 30, 30, 2.6, l, m);
  // clay pot
  g.rect(7, 34, 18, 4, C.clay).rect(7, 34, 18, 1, C.clayLight).rect(7, 34, 2, 4, C.clayLight).rect(22, 35, 3, 3, C.clayDark);
  g.rect(9, 38, 14, 10, C.clay).rect(9, 38, 14, 1, C.clayDark).rect(9, 39, 2, 9, C.clayLight).rect(20, 39, 3, 9, C.clayDark);
  g.set(9, 46, null).set(9, 47, null).set(22, 46, null).set(22, 47, null);
  return g;
}

/** Tiny framed candlestick chart. Decorative: the candles are not real data. */
export function candlestickFrame(): Grid {
  const w = 46;
  const h = 34;
  const g = new Grid(w, h);
  g.rect(0, 0, w, h, C.woodMid).rect(0, 0, w, 1, C.woodLight).rect(0, 0, 1, h, C.woodLight);
  g.rect(w - 1, 1, 1, h - 1, C.woodDark).rect(1, h - 1, w - 1, 1, C.woodDark);
  g.rect(3, 3, w - 6, h - 6, C.paper).rect(3, 3, w - 6, 1, C.paperDim).rect(3, 3, 1, h - 6, C.paperDim);
  for (const y of [10, 16, 22]) for (let x = 6; x < w - 5; x += 3) g.set(x, y, C.paperDim);
  // [wick top, body top, body bottom, wick bottom, rising?]
  const candles: [number, number, number, number, boolean][] = [
    [20, 22, 26, 28, true],
    [17, 19, 23, 25, true],
    [18, 19, 22, 26, false],
    [14, 16, 22, 23, true],
    [10, 12, 17, 19, true],
    [11, 12, 16, 20, false],
    [7, 9, 16, 17, true],
  ];
  candles.forEach(([top, open, close, bottom, up], i) => {
    const x = 6 + i * 5;
    const color = up ? C.green : C.red;
    g.rect(x + 1, top, 1, bottom - top + 1, color).rect(x, open, 3, close - open + 1, color);
  });
  return g;
}

export const SHELF = { surface: 4, front: 9 };

/** `shaded` lists where things stand, so they can shade the top of the shelf to their right. */
export function shelf(w: number, shaded: { x: number; w: number }[], brackets: number[]): Grid {
  const { surface, front } = SHELF;
  const g = new Grid(w, surface + front + 14);
  for (const x of brackets) {
    g.rect(x, surface + front, 6, 12, C.woodMid).rect(x, surface + front, 1, 12, C.wood).rect(x + 4, surface + front, 2, 12, C.woodDark);
    g.rect(x, surface + front, 6, 2, C.woodDark).rect(x + 1, surface + front + 12, 4, 1, C.woodDark);
  }
  g.rect(0, 0, w, surface, C.woodLight);
  for (const item of shaded) g.rect(item.x, 0, item.w + 4, 3, C.woodMid);
  g.rect(0, surface, w, front, C.wood).rect(0, surface + front - 2, w, 2, C.woodDark);
  // Wood grain: broken lines at fixed, uneven intervals.
  for (let x = 5, i = 0; x < w - 10; i++) {
    const length = [22, 9, 31, 14, 18][i % 5];
    const y = surface + [2, 5, 3, 1, 5][i % 5];
    g.rect(x, y, Math.min(length, w - 6 - x), 1, C.woodMid);
    x += length + [7, 3, 12, 5][i % 4];
  }
  return g;
}

/** Sunlight through a two-by-three-pane window. The panes slope 1 down for 2 across, like every shadow. */
export function sunlight(): Grid {
  const pane = { w: 58, h: 40, gap: 8 };
  const w = pane.w * 3 + pane.gap * 2;
  const flat = pane.h * 2 + pane.gap;
  const g = new Grid(w, flat + Math.floor(w / 2));
  for (let col = 0; col < 3; col++) {
    for (let row = 0; row < 2; row++) {
      const x0 = col * (pane.w + pane.gap);
      const y0 = row * (pane.h + pane.gap);
      for (let x = 0; x < pane.w; x++) {
        for (let y = 0; y < pane.h; y++) {
          const edge = x < 3 || y < 3 || x >= pane.w - 3 || y >= pane.h - 3;
          g.set(x0 + x, y0 + y + Math.floor((x0 + x) / 2), edge ? C.lightEdge : C.light);
        }
      }
    }
  }
  return g;
}

/** On phones there is no room left on the shelf, so the robot hangs from its edge... */
export function hangingRobot(): Grid {
  const g = new Grid(26, 44);
  blit(g, robot(), 0, 8);
  // Clear the standing arms and antenna, then reach up on both sides of the head.
  g.rect(0, 22, 6, 12, null).rect(21, 28, 5, 12, null).rect(12, 8, 3, 6, null);
  for (const x of [0, 24]) g.rect(x, 3, 2, 27, C.steelDark).rect(x - (x ? 1 : 0), 0, 3, 3, C.steel);
  g.rect(2, 28, 4, 2, C.steelDark).rect(21, 28, 3, 2, C.steelDark);
  return g;
}

/** ...and the plant hangs in its pot below. */
export function hangingPlant(): Grid {
  const g = new Grid(34, 58);
  const { greenLight: l, green: m, greenDark: d } = C;
  for (let i = 0; i < 20; i++) {
    const spread = Math.floor(i / 2);
    g.set(16 - spread, i, C.woodDark).set(17 + spread, i, C.woodDark);
  }
  g.leaf(17, 22, 11, 7, 2.8, l, m).leaf(17, 22, 23, 8, 2.8, m, d).leaf(17, 22, 17, 5, 2.8, l, d);
  g.rect(7, 20, 20, 4, C.clay).rect(7, 20, 20, 1, C.clayLight).rect(7, 20, 2, 4, C.clayLight).rect(24, 21, 3, 3, C.clayDark);
  g.rect(9, 24, 16, 9, C.clay).rect(9, 24, 16, 1, C.clayDark).rect(9, 25, 2, 8, C.clayLight).rect(22, 25, 3, 8, C.clayDark);
  g.rect(9, 32, 1, 1, null).rect(24, 32, 1, 1, null);
  // trailing vines
  g.leaf(8, 20, 2, 32, 2.4, l, m).leaf(4, 30, 7, 43, 2.4, l, m).leaf(6, 41, 2, 54, 2.2, m, d);
  g.leaf(26, 20, 31, 31, 2.4, m, d).leaf(30, 29, 27, 42, 2.4, l, m);
  return g;
}
