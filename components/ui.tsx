import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { isPlaceholder } from "@/lib/placeholder";

/** Shows a value, or marks it clearly while it is still a placeholder. */
export function Value({ children }: { children: string }) {
  if (!isPlaceholder(children)) return <>{children}</>;
  return <span className="rounded border border-dashed border-orange px-1.5 font-mono text-[0.85em] text-orange">{children}</span>;
}

export function Section({
  id,
  number,
  label,
  heading,
  aside,
  children,
}: {
  id: string;
  number: number;
  label: string;
  heading: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="py-20 md:py-36">
      <div className="wrap reveal flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow flex items-center gap-3">
            <span className="text-violet">{String(number).padStart(2, "0")}</span>
            <span className="h-px w-8 bg-line" />
            {label}
          </p>
          <h2 className="mt-4 max-w-3xl text-4xl font-medium tracking-[-0.035em] md:-ml-1.5 md:text-6xl md:leading-none">{heading}</h2>
        </div>
        {aside}
      </div>
      <div className="mt-12 md:mt-16">{children}</div>
    </section>
  );
}

export function OutLink({ url, label }: { url: string; label: string }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-violet">
      {label}
      <ArrowUpRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}

/** Turns **bold** and *gradient* marks from the content files into styled text. */
export function RichText({ children }: { children: string }) {
  return children.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((part, i) => {
    if (part.startsWith("**"))
      return (
        <strong key={i} className="font-semibold text-fg underline decoration-violet/45 decoration-4 underline-offset-2 [text-decoration-skip-ink:none]">
          {part.slice(2, -2)}
        </strong>
      );
    if (part.startsWith("*")) return <span key={i} className="brand-text">{part.slice(1, -1)}</span>;
    return part;
  });
}
