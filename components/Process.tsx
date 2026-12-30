"use client";

import { useState } from "react";
import type { Content } from "@/lib/content";

export function Process({ process }: { process: Content["now"]["process"] }) {
  const [active, setActive] = useState(0);
  const { steps } = process;
  const columns = 3;

  return (
    <div className="card reveal p-6 md:p-10">
      <div className="eyebrow flex justify-between text-[10px]">
        <h3>{process.label}</h3>
        <span className="hidden md:block">{process.hint}</span>
      </div>
      <div className="relative mt-8">
        {/* One line on wide screens; on phones each row of three has its own. */}
        <span className="absolute inset-x-0 top-3 hidden h-px bg-line md:block" />
        <span
          className="brand-line absolute top-3 left-0 hidden h-px transition-[width] duration-500 md:block"
          style={{ width: `${((active + 0.5) / steps.length) * 100}%` }}
        />
        <ol className="relative grid grid-cols-3 gap-y-8 md:grid-cols-6">
          {steps.map((step, i) => (
            <li key={step.name} className="relative">
              <span className={`absolute inset-x-0 top-3 h-px md:hidden ${i < active ? "brand-line" : "bg-line"}`} hidden={i % columns === columns - 1 && i === steps.length - 1} />
              <button
                type="button"
                aria-pressed={active === i}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className="group relative block text-left"
              >
                <span
                  className={`grid size-6 place-items-center rounded-full border transition-all ${
                    active === i ? "border-violet bg-violet shadow-[0_0_0_4px_var(--bg),0_0_0_5px_var(--violet)]" : "border-line bg-bg"
                  }`}
                >
                  <span className={`size-1.5 rounded-full ${active === i ? "bg-bg" : "bg-muted"}`} />
                </span>
                <span className="mt-4 block font-mono text-[10px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className={`mt-2 block text-[15px] transition-colors ${active === i ? "font-semibold" : "text-muted group-hover:text-fg"}`}>{step.name}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p key={active} aria-live="polite" className="panel-in mt-8 min-h-24 border-t border-line pt-7 text-lg leading-snug font-medium tracking-tight md:min-h-0 md:text-xl">
        <span className="block max-w-2xl">{steps[active].text}</span>
      </p>
    </div>
  );
}
