"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import type { Content } from "@/lib/content";

export function Footer({ site, year }: { site: Content["site"]; year: number }) {
  const { timeLabel, timeZone, builtWith, backToTop } = site.footer;
  const [time, setTime] = useState("--:--:--");

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { timeZone, timeStyle: "medium" });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [timeZone]);

  return (
    <footer className="wrap pt-20 pb-10">
      <div className="border-t border-line pt-10">
        <p aria-hidden className="text-[clamp(4rem,13vw,11.5rem)] leading-[0.82] font-medium tracking-[-0.055em] text-fg/7 select-none">
          {site.firstName}
          <br />
          {site.lastName}
        </p>
        <div className="eyebrow mt-14 flex flex-wrap justify-between gap-x-8 gap-y-4 text-[10px] tracking-widest">
          <span>© {year} {site.firstName} {site.lastName}</span>
          <span>{timeLabel} · <span className="tabular-nums">{time}</span></span>
          <span>{builtWith}</span>
          <a href="#top" className="inline-flex items-center gap-1.5 hover:text-fg">{backToTop} <ArrowUp size={12} aria-hidden /></a>
        </div>
      </div>
    </footer>
  );
}
