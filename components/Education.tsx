import type { Content } from "@/lib/content";
import { Section, Value } from "./ui";

export function Education({ education, number }: { education: Content["education"]; number: number }) {
  return (
    <Section id="education" number={number} label={education.label} heading={education.heading}>
      <ul className="wrap grid gap-4 md:grid-cols-2">
        {education.items.map((item, i) => (
          <li key={item.name} className="card reveal p-7 md:min-h-60">
            <div className="flex justify-between font-mono text-[11px] text-muted uppercase">
              <Value>{item.period}</Value>
              <span className="text-violet">/{String(i + 1).padStart(2, "0")}</span>
            </div>
            <h3 className="mt-9 text-xl font-medium tracking-tight">{item.name}</h3>
            <p className="mt-1 text-sm text-muted">{item.place}</p>
            {item.text && <p className="mt-6 text-[15px]">{item.text}</p>}
          </li>
        ))}
      </ul>
    </Section>
  );
}
