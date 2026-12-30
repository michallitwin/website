import { Bot, ChartScatter, FlaskConical, Workflow } from "lucide-react";
import type { Content } from "@/lib/content";
import { Process } from "./Process";
import { Section } from "./ui";

const ICONS = { agent: Bot, model: ChartScatter, api: Workflow, test: FlaskConical };

export function Now({ now, number }: { now: Content["now"]; number: number }) {
  return (
    <Section id="now" number={number} label={now.label} heading={now.heading}>
      <div className="wrap">
        <p className="reveal max-w-2xl text-lg leading-relaxed text-muted md:text-xl md:leading-snug">{now.intro}</p>
        <div className="mt-14">
          <Process process={now.process} />
        </div>
        <h3 className="eyebrow mt-20">{now.build.label}</h3>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {now.build.items.map((item, i) => {
            const Icon = ICONS[item.icon];
            return (
              <li key={item.name} className="card reveal p-6 transition-colors hover:border-violet/40">
                <div className="flex items-start justify-between">
                  <span className="grid size-10 place-items-center rounded-xl border border-line bg-inset">
                    <Icon size={17} aria-hidden />
                  </span>
                  <span className="font-mono text-[11px] text-muted">/{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h4 className="mt-10 text-lg font-medium tracking-tight">{item.name}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
