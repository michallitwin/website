"use client";

import { useEffect, useRef } from "react";

type Node = { x: number; y: number; z: number; accent: boolean };

/** Points spread evenly over a sphere, with a little noise so it looks organic. */
function sphere(count: number, radius: number, noise: number): Node[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    const r = radius * (1 + Math.sin(i * 12.9898) * noise);
    return { x: Math.cos(golden * i) * ring * r, y: y * r, z: Math.sin(golden * i) * ring * r, accent: i % 17 === 5 };
  });
}

function nearestEdges(nodes: Node[], perNode: number): [number, number][] {
  const edges = new Map<string, [number, number]>();
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2 }))
      .sort((p, q) => p.d - q.d)
      .slice(1, perNode + 1)
      .forEach(({ j }) => edges.set(`${Math.min(i, j)}-${Math.max(i, j)}`, [i, j]));
  });
  return [...edges.values()];
}

export function Network() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const layers = [
      { nodes: sphere(230, 1, 0.07), alpha: 1 },
      { nodes: sphere(90, 0.45, 0.04), alpha: 0.35 },
    ].map((layer) => ({ ...layer, edges: nearestEdges(layer.nodes, 3) }));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: -9999, y: -9999, tiltX: 0, tiltY: 0 };
    let tilt = { x: 0, y: 0 };
    let size = { w: 0, h: 0 };
    let color = "";
    let accent = "";
    let frame = 0;
    let visible = true;

    const draw = (time: number) => {
      const { w, h } = size;
      const radius = Math.min(w, h) * 0.44;
      tilt = { x: tilt.x + (pointer.tiltX - tilt.x) * 0.05, y: tilt.y + (pointer.tiltY - tilt.y) * 0.05 };
      const turn = (still.matches ? 0.6 : time * 0.00009) + tilt.x * 0.5;
      const lean = 0.25 + tilt.y * 0.4;
      const [ct, st, cl, sl] = [Math.cos(turn), Math.sin(turn), Math.cos(lean), Math.sin(lean)];
      ctx.clearRect(0, 0, w, h);

      for (const { nodes, edges, alpha } of layers) {
        const points = nodes.map((n) => {
          const x = n.x * ct + n.z * st;
          const z = n.z * ct - n.x * st;
          const y = n.y * cl - z * sl;
          const depth = n.y * sl + z * cl;
          const scale = radius * (1 + depth * 0.12);
          let px = w / 2 + x * scale;
          let py = h / 2 + y * scale;
          // Nodes step aside for the pointer.
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 110 && distance > 0) {
            const push = ((110 - distance) / 110) ** 2 * 34;
            px += (dx / distance) * push;
            py += (dy / distance) * push;
          }
          return { px, py, light: (0.45 + 0.4 * depth) * alpha, accent: n.accent };
        });
        ctx.lineWidth = 0.7;
        for (const [a, b] of edges) {
          ctx.strokeStyle = `rgb(${color} / ${Math.max(0.05, (points[a].light + points[b].light) * 0.16)})`;
          ctx.beginPath();
          ctx.moveTo(points[a].px, points[a].py);
          ctx.lineTo(points[b].px, points[b].py);
          ctx.stroke();
        }
        for (const p of points) {
          ctx.globalAlpha = Math.max(0.12, p.light);
          ctx.fillStyle = p.accent ? accent : `rgb(${color})`;
          ctx.beginPath();
          ctx.arc(p.px, p.py, p.accent ? 2.3 : 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    };

    const loop = (time: number) => {
      draw(time);
      frame = visible && !still.matches ? requestAnimationFrame(loop) : 0;
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      loop(performance.now());
    };
    const readColors = () => {
      const style = getComputedStyle(document.documentElement);
      color = style.getPropertyValue("--node").trim();
      accent = style.getPropertyValue("--orange").trim();
      restart();
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      size = { w: canvas.clientWidth, h: canvas.clientHeight };
      canvas.width = size.w * ratio;
      canvas.height = size.h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      restart();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || still.matches) return;
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.tiltX = event.clientX / window.innerWidth - 0.5;
      pointer.tiltY = event.clientY / window.innerHeight - 0.5;
    };

    readColors();
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const themes = new MutationObserver(readColors);
    themes.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) restart();
    });
    onScreen.observe(canvas);
    window.addEventListener("pointermove", move);
    still.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      themes.disconnect();
      onScreen.disconnect();
      window.removeEventListener("pointermove", move);
      still.removeEventListener("change", restart);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="size-full" />;
}
