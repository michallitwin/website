"use client";

import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Content } from "@/lib/content";
import { Resume } from "./Resume";

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private mode: the choice just is not remembered.
  }
}

export function Header({ site }: { site: Content["site"] }) {
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("section[id]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const links = (className: string) =>
    site.menu.map((item) => (
      <a
        key={item.target}
        href={`#${item.target}`}
        onClick={() => setOpen(false)}
        aria-current={active === item.target ? "true" : undefined}
        className={`${className} rounded-full text-muted transition-colors hover:text-fg aria-[current]:bg-fg/8 aria-[current]:text-fg`}
      >
        {item.label}
      </a>
    ));

  return (
    <header className="fixed inset-x-0 top-4 z-40 px-4">
      <div className="mx-auto max-w-5xl rounded-[28px] border border-line bg-bg/70 backdrop-blur-xl">
        <div className="flex h-[52px] items-center justify-between pr-2 pl-5">
          <a href="#top" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <span aria-hidden className="brand-line grid size-6 place-items-center rounded-full text-[10px] font-bold text-white">
              {site.firstName[0]}
              {site.lastName[0]}
            </span>
            {site.firstName} {site.lastName}
          </a>
          <nav aria-label={site.sectionsLabel} className="hidden items-center text-[13px] lg:flex">{links("px-3 py-1.5")}</nav>
          <div className="flex items-center gap-1">
            <button type="button" onClick={toggleTheme} aria-label={site.themeLabel} className="grid size-10 place-items-center text-muted hover:text-fg">
              <Sun size={16} className="light:hidden" />
              <Moon size={16} className="hidden light:block" />
            </button>
            <Resume
              file={site.resume.file}
              label={site.resume.shortLabel}
              className="hidden h-9 items-center gap-2 rounded-full bg-fg px-4 text-[13px] font-medium text-bg sm:inline-flex"
            />
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={site.menuLabel} className="grid size-10 place-items-center lg:hidden">
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {open && <nav aria-label={site.sectionsLabel} className="grid gap-1 border-t border-line p-3 lg:hidden">{links("px-4 py-3")}</nav>}
      </div>
    </header>
  );
}
