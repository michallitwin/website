import { ArrowUpRight } from "lucide-react";
import type { Content } from "@/lib/content";
import { isPlaceholder } from "@/lib/placeholder";
import { ContactForm } from "./ContactForm";
import { Section, Value } from "./ui";

export function Contact({ contact, number }: { contact: Content["contact"]; number: number }) {
  const row = "flex items-center justify-between py-4 text-[17px] text-muted";
  return (
    <Section id="contact" number={number} label={contact.label} heading={contact.heading}>
      <div className="wrap grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <p className="text-lg text-muted md:text-xl">{contact.intro}</p>
          <ul className="mt-9 divide-y divide-line border-y border-line">
            {contact.links.map((link) => (
              <li key={link.label}>
                {isPlaceholder(link.url) ? (
                  <span className={row}>{link.label} <Value>{link.url}</Value></span>
                ) : (
                  <a href={link.url} target={link.url.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" className={`${row} transition-colors hover:text-fg`}>
                    {link.label}
                    <ArrowUpRight size={16} aria-hidden />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
        <ContactForm form={contact.form} />
      </div>
    </Section>
  );
}
