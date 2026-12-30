import type { Grid } from "@/lib/pixel/grid";

/** Renders a pixel grid as an SVG, sized in whole art pixels. */
export function PixelArt({ grid }: { grid: Grid }) {
  return (
    <svg
      aria-hidden="true"
      className="block"
      viewBox={`0 0 ${grid.w} ${grid.h}`}
      shapeRendering="crispEdges"
      style={{ width: `calc(var(--px) * ${grid.w})`, height: `calc(var(--px) * ${grid.h})` }}
    >
      {grid.toPaths().map(({ color, d }) => (
        <path key={color} fill={color} d={d} />
      ))}
    </svg>
  );
}
