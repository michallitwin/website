import type { Content } from "@/lib/content";
import { isPlaceholder } from "@/lib/placeholder";
import { RichText, Section, Value } from "./ui";

type Props = { about: Content["about"]; site: Content["site"]; number: number };

export function About({ about, site, number }: Props) {
  const name = `${site.firstName} ${site.lastName}`;
  return (
    <Section id="about" number={number} label={about.label} heading={about.heading}>
      <div className="wrap grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="reveal">
          <div className="card p-6">
            <div className="mx-auto aspect-square w-full max-w-[360px] rounded-full bg-linear-to-b from-violet via-line to-orange p-[3px]">
              <div className="grid size-full place-items-center overflow-hidden rounded-full border-[6px] border-bg bg-inset">
                {isPlaceholder(about.photo) ? (
                  <span className="grid justify-items-center gap-3 text-7xl font-medium tracking-tighter text-muted">
                    {site.firstName[0]}
                    {site.lastName[0]}
                    <span className="text-xs tracking-normal"><Value>{about.photo}</Value></span>
                  </span>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- a static export cannot optimise images
                  <img src={about.photo} alt={name} className="size-full object-cover grayscale" />
                )}
              </div>
            </div>
            <div className="mt-7 flex items-center justify-between">
              <span className="text-sm font-semibold">{name}</span>
              <span className="font-mono text-[11px] text-muted">{about.role}</span>
            </div>
          </div>
          <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-5">
            {about.facts.map((fact) => (
              <div key={fact.label}>
                <dt className="eyebrow text-[10px]">{fact.label}</dt>
                <dd className="mt-1.5 text-sm font-medium"><Value>{fact.value}</Value></dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="reveal">
          <p className="text-3xl leading-tight font-medium tracking-[-0.03em] md:text-[40px]"><RichText>{about.lead}</RichText></p>
          <div className="mt-9 grid gap-5 text-[17px] leading-[1.75] text-muted">
            {about.paragraphs.map((paragraph) => <p key={paragraph}><RichText>{paragraph}</RichText></p>)}
          </div>
        </div>
      </div>
    </Section>
  );
}
