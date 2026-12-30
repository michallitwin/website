import displayFont from "./display-font.json";
import { Grid } from "./grid";

/** Spine capitals: 6 x 9 pixels, 2-pixel strokes. */
const SPINE: Record<string, string> = {
  A: ".####.|######|##..##|##..##|######|######|##..##|##..##|##..##",
  B: "#####.|######|##..##|##..##|#####.|##..##|##..##|######|#####.",
  C: ".####.|######|##..##|##....|##....|##....|##..##|######|.####.",
  D: "#####.|######|##..##|##..##|##..##|##..##|##..##|######|#####.",
  E: "######|######|##....|##....|#####.|##....|##....|######|######",
  F: "######|######|##....|##....|#####.|#####.|##....|##....|##....",
  G: ".####.|######|##..##|##....|##.###|##.###|##..##|######|.####.",
  H: "##..##|##..##|##..##|######|######|##..##|##..##|##..##|##..##",
  I: "##|##|##|##|##|##|##|##|##",
  J: "....##|....##|....##|....##|....##|....##|##..##|######|.####.",
  K: "##..##|##..##|##.##.|####..|###...|####..|##.##.|##..##|##..##",
  L: "##....|##....|##....|##....|##....|##....|##....|######|######",
  M: "##...##|###.###|#######|#######|##.#.##|##...##|##...##|##...##|##...##",
  N: "##..##|###.##|###.##|######|######|##.###|##.###|##..##|##..##",
  O: ".####.|######|##..##|##..##|##..##|##..##|##..##|######|.####.",
  P: "#####.|######|##..##|##..##|######|#####.|##....|##....|##....",
  Q: ".####.|######|##..##|##..##|##..##|##..##|##.##.|######|.###.#",
  R: "#####.|######|##..##|##..##|######|#####.|##.##.|##..##|##..##",
  S: ".####.|######|##..##|##....|.####.|....##|##..##|######|.####.",
  T: "######|######|..##..|..##..|..##..|..##..|..##..|..##..|..##..",
  U: "##..##|##..##|##..##|##..##|##..##|##..##|##..##|######|.####.",
  V: "##..##|##..##|##..##|##..##|##..##|##..##|##..##|.####.|..##..",
  W: "##...##|##...##|##...##|##.#.##|##.#.##|##.#.##|#######|#######|.##.##.",
  X: "##..##|##..##|##..##|.####.|..##..|.####.|##..##|##..##|##..##",
  Y: "##..##|##..##|##..##|######|.####.|..##..|..##..|..##..|..##..",
  Z: "######|######|....##|...##.|..##..|.##...|##....|######|######",
};

/** Small capitals for the envelope: 5 pixels high. */
const SMALL: Record<string, string> = {
  A: ".#.|#.#|###|#.#|#.#",
  B: "##.|#.#|##.|#.#|##.",
  C: ".##|#..|#..|#..|.##",
  D: "##.|#.#|#.#|#.#|##.",
  E: "###|#..|##.|#..|###",
  F: "###|#..|##.|#..|#..",
  G: ".##|#..|#.#|#.#|.##",
  H: "#.#|#.#|###|#.#|#.#",
  I: "#|#|#|#|#",
  J: "..#|..#|..#|#.#|.#.",
  K: "#.#|#.#|##.|#.#|#.#",
  L: "#..|#..|#..|#..|###",
  M: "#...#|##.##|#.#.#|#...#|#...#",
  N: "#..#|##.#|#.##|#..#|#..#",
  O: ".#.|#.#|#.#|#.#|.#.",
  P: "##.|#.#|##.|#..|#..",
  Q: ".#.|#.#|#.#|.#.|..#",
  R: "##.|#.#|##.|#.#|#.#",
  S: ".##|#..|.#.|..#|##.",
  T: "###|.#.|.#.|.#.|.#.",
  U: "#.#|#.#|#.#|#.#|###",
  V: "#.#|#.#|#.#|#.#|.#.",
  W: "#...#|#...#|#.#.#|##.##|#...#",
  X: "#.#|#.#|.#.|#.#|#.#",
  Y: "#.#|#.#|.#.|.#.|.#.",
  Z: "###|..#|.#.|#..|###",
};

function drawCaps(font: Record<string, string>, height: number, text: string, color: string): Grid {
  const glyphs = [...text.toUpperCase()].map((ch) => {
    if (!font[ch]) throw new Error(`No pixel letter for "${ch}" in "${text}"`);
    return font[ch].split("|");
  });
  const width = glyphs.reduce((sum, g) => sum + g[0].length + 1, -1);
  const grid = new Grid(width, height);
  let x = 0;
  for (const glyph of glyphs) {
    grid.stamp(x, 0, glyph, { "#": color });
    x += glyph[0].length + 1;
  }
  return grid;
}

export const spineText = (text: string, color: string) => drawCaps(SPINE, 9, text, color);
export const smallText = (text: string, color: string) => drawCaps(SMALL, 5, text, color);

/** Copies a grid onto another one, turned a quarter clockwise so it reads top to bottom. */
export function blitTurned(target: Grid, source: Grid, x: number, y: number): void {
  for (let j = 0; j < source.h; j++) {
    for (let i = 0; i < source.w; i++) {
      const color = source.get(i, j);
      if (color) target.set(x + source.h - 1 - j, y + i, color);
    }
  }
}

export function blit(target: Grid, source: Grid, x: number, y: number): void {
  for (let j = 0; j < source.h; j++) {
    for (let i = 0; i < source.w; i++) {
      const color = source.get(i, j);
      if (color) target.set(x + i, y + j, color);
    }
  }
}

type Glyph = { left: number; advance: number; rows: string[] };

/** One word of the big wall lettering, cropped to its cap height and baseline. */
export function wallWord(word: string, color: string): Grid {
  const glyphs = displayFont.glyphs as Record<string, Glyph>;
  const top = displayFont.ascent - 28;
  const height = 28 + 2;
  const letters = [...word].map((ch) => {
    if (!glyphs[ch]) {
      throw new Error(`content/site.json → name: the wall lettering has no letter "${ch}" (see lib/pixel/display-font.json)`);
    }
    return glyphs[ch];
  });
  const grid = new Grid(letters.reduce((sum, g) => sum + g.advance, 4), height);
  let x = 2;
  for (const letter of letters) {
    grid.stamp(x + letter.left, 0, letter.rows.slice(top, top + height), { "#": color });
    x += letter.advance;
  }
  return grid;
}
