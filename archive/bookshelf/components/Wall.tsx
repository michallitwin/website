"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

type Point = { x: number; y: number };
export type WallItem = {
  id: string;
  wide: Point;
  tall: Point;
  depth: number;
  only?: "wide" | "tall";
  art: ReactNode;
  shadow: ReactNode;
};
type Pickable = WallItem & { label: string };

type Props = {
  name: string;
  shelfLabel: string;
  sunlight: ReactNode;
  lettering: WallItem[];
  objects: WallItem[];
  shelves: WallItem[];
  pickables: Pickable[];
};

/** `shift` moves an item along the light: 2 right and 1 down per unit. */
function place(wide: Point, tall: Point, shift = 0): CSSProperties {
  return {
    "--wide-x": wide.x + shift * 2,
    "--wide-y": wide.y + shift,
    "--tall-x": tall.x + shift * 2,
    "--tall-y": tall.y + shift,
  } as CSSProperties;
}

const visibility = (only?: "wide" | "tall") => (only ? `only-${only}` : "");

export function Wall({ name, shelfLabel, sunlight, lettering, objects, shelves, pickables }: Props) {
  const [lifted, setLifted] = useState<string | null>(null);

  const still = (item: WallItem) => (
    <div key={item.id} className={`placed pointer-events-none ${visibility(item.only)}`} style={place(item.wide, item.tall)}>
      {item.art}
    </div>
  );

  return (
    <main className="relative h-svh w-full overflow-hidden">
      <div className="scene">
        <div className="placed" style={place({ x: 78, y: -34 }, { x: -6, y: 4 })}>
          {sunlight}
        </div>

        {/* All wall shadows share one layer, so overlapping ones do not get darker. */}
        <div className="absolute inset-0 opacity-20" aria-hidden="true">
          {[...lettering, ...objects, ...shelves, ...pickables].map((item) => (
            <div
              key={item.id}
              className={`placed lift ${visibility(item.only)}`}
              data-lifted={lifted === item.id}
              style={place(item.wide, item.tall, item.depth)}
            >
              {item.shadow}
            </div>
          ))}
        </div>

        <h1>
          <span className="sr-only">{name}</span>
          {lettering.map(still)}
        </h1>

        {shelves.map(still)}
        {objects.map(still)}

        <nav aria-label={shelfLabel}>
          {pickables.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              className="placed lift pickable"
              data-lifted={lifted === item.id}
              style={place(item.wide, item.tall)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setLifted(item.id)}
              onPointerLeave={() => setLifted(null)}
              onFocus={() => setLifted(item.id)}
              onBlur={() => setLifted(null)}
            >
              {item.art}
            </button>
          ))}
        </nav>
      </div>
    </main>
  );
}
