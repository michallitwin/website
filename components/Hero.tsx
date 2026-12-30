import { ArrowRight } from "lucide-react";
import type { Content } from "@/lib/content";
import { Network } from "./Network";
import { Resume } from "./Resume";

export function Hero({ site }: { site: Content["site"] }) {
  return (
    <div id="top" className="relative flex min-h-svh items-center overflow-hidden">
      <div className="absolute top-1/2 left-1/2 aspect-square w-[min(100vw,420px)] -translate-x-1/2 -translate-y-1/2 opacity-45 lg:left-[68%] lg:w-[min(46vw,580px)] lg:-translate-y-[54%] lg:opacity-100">
        <Network />
      </div>
      <div className="wrap pointer-events-none relative [&_a]:pointer-events-auto">
        <a href="#now" className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-line bg-bg/60 py-1.5 pr-4 pl-2 text-[13px] text-muted transition-colors hover:border-violet/50">
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2 py-1 font-mono text-[10px] tracking-wider text-emerald-400 uppercase light:text-emerald-700">
            <span className="size-1.5 rounded-full bg-current" />
            {site.status.tag}
          </span>
          <span>
            <span className="hidden sm:inline">{site.status.text} </span>
            <strong className="font-medium text-fg">{site.status.strong}</strong>
          </span>
          <ArrowRight size={13} aria-hidden />
        </a>
        <h1 className="mt-8 text-[clamp(3.4rem,9.5vw,8.5rem)] leading-[0.92] font-medium tracking-[-0.055em]">
          {site.firstName}{" "}
          <br />
          <span className="name-gradient -mb-[0.12em] inline-block pr-[0.08em] pb-[0.12em]">{site.lastName}</span>
        </h1>
        <p className="mt-9 max-w-md text-xl leading-snug font-medium tracking-tight">{site.tagline}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <a href="#contact" className="group inline-flex h-12 items-center gap-2 rounded-full bg-fg px-6 text-sm font-medium text-bg">
            {site.contactButton}
            <ArrowRight size={15} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </a>
          <Resume file={site.resume.file} label={site.resume.label} className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-card px-6 text-sm font-semibold" />
        </div>
      </div>
      <div className="wrap absolute inset-x-0 bottom-8 flex items-end justify-between">
        <span className="eyebrow flex h-10 items-center gap-3 normal-case">
          <span className="h-full w-px overflow-hidden bg-line">
            <span className="scroll-tick block h-3 w-px bg-fg" />
          </span>
          {site.scrollHint}
        </span>
        <span className="eyebrow hidden lg:block motion-reduce:lg:hidden">{site.networkHint}</span>
      </div>
    </div>
  );
}
