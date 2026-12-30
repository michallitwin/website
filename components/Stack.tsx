"use client";

import { useState } from "react";
import type { Tool } from "@/lib/tool-icons";

type Group = { name: string; tools: Tool[] };

function Badge({ tool }: { tool: Tool }) {
  return (
    <span className="flex items-center gap-3 text-sm font-medium whitespace-nowrap">
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-white text-xs font-semibold text-zinc-900">
        {tool.icon ? (
          <svg viewBox="0 0 24 24" className="size-5" fill={`#${tool.icon.hex}`}><path d={tool.icon.path} /></svg>
        ) : (
          tool.name.slice(0, 2)
        )}
      </span>
      {tool.name}
    </span>
  );
}

function Marquee({ tools, reverse = false }: { tools: Tool[]; reverse?: boolean }) {
  return (
    <div className="marquee overflow-hidden" aria-hidden="true">
      <div className={`marquee-track flex w-max ${reverse ? "reverse" : ""}`}>
        {[0, 1, 2, 3].map((copy) => (
          <div key={copy} className="flex shrink-0 gap-10 pr-10">
            {tools.map((tool) => <Badge key={tool.name} tool={tool} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Stack({ groups, learning, allLabel }: { groups: Group[]; learning: Group; allLabel: string }) {
  const [active, setActive] = useState(0);
  const every = groups.flatMap((group) => group.tools);
  const half = Math.ceil(every.length / 2);
  // Tools still being learned stay in their own tab, so they are never shown as known.
  const tabs = [...groups, learning, { name: allLabel, tools: every }];

  return (
    <>
      <div className="grid gap-7 motion-reduce:hidden">
        <Marquee tools={every.slice(0, half)} />
        <Marquee tools={every.slice(half)} reverse />
      </div>
      <div className="wrap mt-16 motion-reduce:mt-0">
        <div className="-mx-6 flex gap-1 overflow-x-auto px-6 [scrollbar-width:none] md:flex-wrap">
          {tabs.map((tab, i) => (
            <button
              key={tab.name}
              type="button"
              aria-pressed={active === i}
              onClick={() => setActive(i)}
              className="shrink-0 rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-fg aria-pressed:bg-fg aria-pressed:text-bg"
            >
              {tab.name}
            </button>
          ))}
        </div>
        <ul key={active} className="panel-in mt-7 grid grid-cols-2 content-start gap-3 md:min-h-[210px] md:grid-cols-4 lg:grid-cols-6">
          {tabs[active].tools.map((tool) => (
            <li key={tool.name} className="card overflow-hidden rounded-2xl p-3"><Badge tool={tool} /></li>
          ))}
        </ul>
      </div>
    </>
  );
}
