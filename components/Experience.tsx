import { Plus } from "lucide-react";
import type { Content } from "@/lib/content";
import { Section, Value } from "./ui";

export function Experience({ experience, number }: { experience: Content["experience"]; number: number }) {
  return (
    <Section id="experience" number={number} label={experience.label} heading={experience.heading}>
      <div className="wrap">
        <div className="reveal relative border-b border-line">
          <span aria-hidden className="absolute inset-y-0 -left-10 hidden w-0.5 bg-linear-to-b from-violet to-orange min-[1400px]:block" />
          {experience.jobs.map((job) => (
            <details key={job.company} className="group border-t border-line">
              <summary className="grid cursor-pointer list-none grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-1 py-7 [&::-webkit-details-marker]:hidden md:grid-cols-[auto_1fr_1fr_auto_auto] md:gap-x-8">
                <span aria-hidden className="row-span-3 grid size-12 place-items-center rounded-xl border border-line bg-card font-mono text-sm md:row-span-1">
                  {job.company.slice(0, 2)}
                </span>
                <h3 className="text-xl font-medium tracking-tight md:text-2xl">{job.company}</h3>
                <span className="col-start-2 text-muted md:col-start-auto">{job.role}</span>
                <span className="col-start-2 font-mono text-xs text-muted md:col-start-auto"><Value>{job.period}</Value></span>
                <span className="col-start-3 row-start-1 grid size-9 place-items-center rounded-full border border-line md:col-start-auto md:row-start-auto">
                  <Plus size={16} aria-hidden className="transition-transform group-open:rotate-45" />
                </span>
              </summary>
              <div className="max-w-3xl pb-9 pl-17 md:pl-20">
                <ul className="flex flex-wrap gap-2">
                  {job.tags.map((tag) => <li key={tag} className="chip font-mono text-[10px] tracking-wider text-muted uppercase">{tag}</li>)}
                </ul>
                <p className="mt-4 leading-relaxed text-muted"><Value>{job.text}</Value></p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
