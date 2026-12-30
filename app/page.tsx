import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Network } from "@/components/Network";
import { Now } from "@/components/Now";
import { Projects } from "@/components/Projects";
import { Stack } from "@/components/Stack";
import { Section } from "@/components/ui";
import { loadContent } from "@/lib/content";
import { toTool } from "@/lib/tool-icons";

export default function Home() {
  const { site, now, projects, stack, experience, education, about, contact } = loadContent().content;
  const withIcons = (group: { name: string; tools: string[] }) => ({ name: group.name, tools: group.tools.map(toTool) });

  return (
    <>
      <div className="backdrop" aria-hidden="true" />
      <div className="globe" aria-hidden="true">
        <Network />
      </div>
      <div className="scroll-progress brand-line fixed inset-x-0 top-0 z-50 h-0.5" aria-hidden="true" />
      <Header site={site} />
      <main>
        <Hero site={site} />
        <Now now={now} number={1} />
        <Projects projects={projects} number={2} />
        <Section id="stack" number={3} label={stack.label} heading={stack.heading}>
          <Stack groups={stack.groups.map(withIcons)} learning={withIcons(stack.learning)} allLabel={stack.allLabel} />
        </Section>
        <Experience experience={experience} number={4} />
        <Education education={education} number={5} />
        <About about={about} site={site} number={6} />
        <Contact contact={contact} number={7} />
      </main>
      <Footer site={site} year={new Date().getFullYear()} />
    </>
  );
}
