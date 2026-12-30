import { PixelArt } from "@/components/PixelArt";
import { Wall, type WallItem } from "@/components/Wall";
import { loadContent } from "@/lib/content";
import { C } from "@/lib/pixel/palette";
import { buildScene, type Placed } from "@/lib/scene";

/** Draws one placed thing and its shadow. Runs at build time, so no drawing code is shipped. */
function toItem({ id, grid, wide, tall, depth, only }: Placed): WallItem {
  return {
    id,
    wide: { x: wide.x, y: wide.y },
    tall: { x: tall.x, y: tall.y },
    depth,
    only,
    art: <PixelArt grid={grid} />,
    shadow: <PixelArt grid={grid.silhouette(C.shadow)} />,
  };
}

export default function Home() {
  const { content } = loadContent();
  const scene = buildScene(content);
  const { wide, tall } = scene.shelves;

  return (
    <Wall
      name={content.site.name}
      shelfLabel={content.site.shelfLabel}
      sunlight={<PixelArt grid={scene.sunlight} />}
      lettering={scene.lettering.map(toItem)}
      objects={scene.objects.map(toItem)}
      shelves={[
        toItem({ id: "shelf-wide", only: "wide", depth: 4, grid: wide.grid, wide, tall: wide }),
        toItem({ id: "shelf-tall", only: "tall", depth: 4, grid: tall.grid, wide: tall, tall }),
      ]}
      pickables={[...scene.books, scene.envelope].map((item) => ({ ...toItem(item), label: item.label }))}
    />
  );
}
