"use client";

import { useState } from "react";
import type { Content } from "@/lib/content";
import { ProjectVisual } from "./ProjectVisual";
import { OutLink, Section } from "./ui";

export function Projects({ projects: data, number }: { projects: Content["projects"]; number: number }) {
  const { projects } = data;
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const project = projects[active];

  return (
    <Section id="projects" number={number} label={data.label} heading={data.heading} aside={<OutLink {...data.allLink} />}>
      <div className="wrap explorer grid items-start gap-6 lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
        <div className="grid gap-1">
          {projects.map((item, i) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={active === i}
              aria-controls="project-panel"
              onClick={() => {
                setActive(i);
                setAuto(false);
              }}
              className={`relative flex items-center gap-4 overflow-hidden rounded-2xl border px-5 py-5 text-left transition-colors ${
                active === i ? "border-line bg-card font-medium" : "border-transparent text-muted hover:text-fg"
              }`}
            >
              <span className={`font-mono text-[11px] ${active === i ? "text-violet" : ""}`}>{String(i + 1).padStart(2, "0")}</span>
              <span className="text-lg tracking-tight">{item.name}</span>
              {active === i && (
                <span
                  key={`${i}-${auto}`}
                  className={`brand-line absolute inset-x-0 bottom-0 h-0.5 origin-left ${auto ? "auto-progress" : ""}`}
                  onAnimationEnd={() => setActive((i + 1) % projects.length)}
                />
              )}
            </button>
          ))}
        </div>
        <article id="project-panel" className="card p-5 md:p-8 lg:min-h-[640px]">
          <div key={active} className="panel-in">
            <ProjectVisual visual={project.visual} />
            <h3 className="mt-7 text-2xl font-medium tracking-tight">{project.name}</h3>
            <p className="mt-2 leading-relaxed text-muted">{project.text}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {project.tags.map((tag) => <li key={tag} className="chip">{tag}</li>)}
            </ul>
            <div className="mt-6 flex gap-6">{project.links.map((link) => <OutLink key={link.url} {...link} />)}</div>
          </div>
        </article>
      </div>
    </Section>
  );
}
