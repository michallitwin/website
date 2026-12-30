/**
 * A tiny pixel canvas. All art on the site is drawn on it, one cell = one art pixel,
 * and is then turned into SVG paths. The cell size on screen is the CSS variable --px.
 */
export class Grid {
  readonly w: number;
  readonly h: number;
  private cells: (string | null)[];

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.cells = new Array<string | null>(w * h).fill(null);
  }

  get(x: number, y: number): string | null {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.cells[y * this.w + x] : null;
  }

  set(x: number, y: number, color: string | null): this {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.cells[y * this.w + x] = color;
    return this;
  }

  rect(x: number, y: number, w: number, h: number, color: string | null): this {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, color);
    return this;
  }

  /** Cuts single pixels off the corners of a rectangle, so it reads as slightly rounded. */
  cutCorners(x: number, y: number, w: number, h: number, which: "all" | "top" = "all"): this {
    this.set(x, y, null).set(x + w - 1, y, null);
    if (which === "all") this.set(x, y + h - 1, null).set(x + w - 1, y + h - 1, null);
    return this;
  }

  /** Draws rows of text art. Each character is looked up in the palette; others are transparent. */
  stamp(x: number, y: number, rows: readonly string[], palette: Record<string, string>): this {
    rows.forEach((row, j) => {
      [...row].forEach((ch, i) => {
        if (palette[ch]) this.set(x + i, y + j, palette[ch]);
      });
    });
    return this;
  }

  /** Leaf from base to tip: widest in the middle, lit on its upper-left side, with a darker underside. */
  leaf(x0: number, y0: number, x1: number, y1: number, half: number, light: string, dark: string): this {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / len;
    const uy = (y1 - y0) / len;
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const along = ((x - x0) * ux + (y - y0) * uy) / len;
        if (along < 0 || along > 1) continue;
        const across = (x - x0) * -uy + (y - y0) * ux;
        if (Math.abs(across) > half * Math.sin(Math.PI * Math.pow(along, 0.8)) + 0.35) continue;
        // The side whose normal points towards the window (up and left) is the light one.
        const facing = across * (uy + -ux) > 0;
        this.set(x, y, facing ? light : dark);
      }
    }
    return this;
  }

  /** One SVG path per colour, built from merged rectangles. */
  toPaths(): { color: string; d: string }[] {
    const used = new Uint8Array(this.w * this.h);
    const paths = new Map<string, string>();
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const color = this.get(x, y);
        if (!color || used[y * this.w + x]) continue;
        let w = 1;
        while (this.get(x + w, y) === color && !used[y * this.w + x + w]) w++;
        let h = 1;
        const rowMatches = (row: number) => {
          for (let i = x; i < x + w; i++) if (this.get(i, row) !== color || used[row * this.w + i]) return false;
          return true;
        };
        while (y + h < this.h && rowMatches(y + h)) h++;
        for (let j = y; j < y + h; j++) used.fill(1, j * this.w + x, j * this.w + x + w);
        paths.set(color, `${paths.get(color) ?? ""}M${x} ${y}h${w}v${h}h-${w}z`);
      }
    }
    return [...paths].map(([color, d]) => ({ color, d }));
  }

  /** The same shape in one flat colour. Used for shadows. */
  silhouette(color: string): Grid {
    const out = new Grid(this.w, this.h);
    this.cells.forEach((cell, i) => {
      if (cell) out.cells[i] = color;
    });
    return out;
  }
}
