import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { PLACEHOLDER } from "./placeholder.ts";


const text = z.string().trim().min(1, "must not be empty");
const url = z
  .string()
  .refine((v) => v === PLACEHOLDER || /^(https:\/\/[^\s/]+\.[^\s]+|mailto:[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(v), {
    message: `must be an https:// or mailto: link, or ${PLACEHOLDER}`,
  });
const link = z.strictObject({ label: text, url });
/** A file in /public, such as /cv.pdf. */
const publicFile = z.string().refine((v) => v === PLACEHOLDER || (/^\/[^\s]+\.\w+$/.test(v) && existsSync(join(process.cwd(), "public", v))), {
  message: `must be a file that exists in /public, such as /cv.pdf, or ${PLACEHOLDER}`,
});
const formspreeUrl = z.string().refine((v) => v === PLACEHOLDER || /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(v), {
  message: `must look like https://formspree.io/f/abcdwxyz, or ${PLACEHOLDER}`,
});
const section = { label: text, heading: text };
const field = z.strictObject({ label: text, placeholder: text });
const toolGroup = z.strictObject({ name: text, tools: z.array(text).min(1) });

export const SECTION_IDS = ["now", "projects", "stack", "experience", "education", "about", "contact"] as const;

const schemas = {
  site: z.strictObject({
    firstName: text,
    lastName: text,
    title: text,
    description: text,
    menu: z.array(z.strictObject({ label: text, target: z.enum(SECTION_IDS) })).min(1),
    status: z.strictObject({ tag: text, text, strong: text }),
    tagline: text,
    contactButton: text,
    resume: z.strictObject({ label: text, shortLabel: text, file: publicFile }),
    menuLabel: text,
    sectionsLabel: text,
    themeLabel: text,
    scrollHint: text,
    networkHint: text,
    footer: z.strictObject({ timeLabel: text, timeZone: text, builtWith: text, backToTop: text }),
  }),
  now: z.strictObject({
    ...section,
    intro: text,
    process: z.strictObject({
      label: text,
      hint: text,
      steps: z.array(z.strictObject({ name: text, text })).min(2).max(6),
    }),
    build: z.strictObject({
      label: text,
      items: z.array(z.strictObject({ icon: z.enum(["agent", "model", "api", "test"]), name: text, text })).min(1),
    }),
  }),
  projects: z.strictObject({
    ...section,
    allLink: link,
    projects: z
      .array(
        z.strictObject({
          name: text,
          text,
          tags: z.array(text),
          visual: z.discriminatedUnion("type", [
            z.strictObject({ type: z.literal("flow"), input: text, core: text, tools: z.array(text).length(2), output: text }),
            z.strictObject({
              type: z.literal("metrics"),
              caption: text,
              /** The value that fills a whole bar. */
              scale: z.number().positive().default(1),
              metrics: z.array(z.strictObject({ name: text, value: z.number().min(0) })).min(1).max(3),
            }).refine((v) => v.metrics.every((m) => m.value <= v.scale), { message: "a metric is larger than scale (1 unless set)" }),
          ]),
          links: z.array(link),
        }),
      )
      .min(1),
  }),
  stack: z.strictObject({ ...section, allLabel: text, groups: z.array(toolGroup).min(1), learning: toolGroup }),
  experience: z.strictObject({
    ...section,
    jobs: z.array(z.strictObject({ company: text, role: text, period: text, tags: z.array(text), text })).min(1),
  }),
  education: z.strictObject({
    ...section,
    items: z.array(z.strictObject({ period: text, name: text, place: text, text: text.optional() })).min(1),
  }),
  about: z.strictObject({
    ...section,
    lead: text,
    paragraphs: z.array(text).min(1),
    photo: publicFile,
    role: text,
    facts: z.array(z.strictObject({ label: text, value: text })),
  }),
  contact: z.strictObject({
    ...section,
    intro: text,
    links: z.array(link),
    form: z.strictObject({
      endpoint: formspreeUrl,
      name: field,
      email: field,
      subject: field,
      message: field,
      submit: text,
      sending: text,
      sent: text,
      failed: text,
      notConnected: text,
    }),
  }),
};

type Schemas = typeof schemas;
export type Section = keyof Schemas;
export type Content = { [K in Section]: z.infer<Schemas[K]> };

function formatPath(path: PropertyKey[]): string {
  return path.reduce<string>(
    (out, key) => (typeof key === "number" ? `${out}[${key}]` : out ? `${out}.${String(key)}` : String(key)),
    "",
  );
}

/** Reads every content file. Throws one error that lists every problem found. */
export function loadContent(dir = join(process.cwd(), "content")): { content: Content; placeholders: string[] } {
  const problems: string[] = [];
  const placeholders: string[] = [];
  const content: Record<string, unknown> = {};

  for (const [section, schema] of Object.entries(schemas)) {
    const file = `content/${section}.json`;
    let data: unknown;
    try {
      data = JSON.parse(readFileSync(join(dir, `${section}.json`), "utf8"));
    } catch (error) {
      const missing = (error as NodeJS.ErrnoException).code === "ENOENT";
      problems.push(`${file}: ${missing ? "file is missing" : `is not valid JSON (${(error as Error).message})`}`);
      continue;
    }
    const result = schema.safeParse(data);
    if (!result.success) {
      for (const issue of result.error.issues) {
        problems.push(`${file} → ${formatPath(issue.path) || "(top level)"}: ${issue.message}`);
      }
      continue;
    }
    content[section] = result.data;
    findPlaceholders(result.data, [], (path) => placeholders.push(`${file} → ${formatPath(path)}`));
  }

  if (problems.length > 0) {
    throw new Error(`Content check failed, ${problems.length} problem(s):\n${problems.map((p) => `  ✗ ${p}`).join("\n")}`);
  }
  return { content: content as Content, placeholders };
}

function findPlaceholders(value: unknown, path: PropertyKey[], report: (path: PropertyKey[]) => void): void {
  if (value === PLACEHOLDER) report(path);
  else if (Array.isArray(value)) value.forEach((v, i) => findPlaceholders(v, [...path, i], report));
  else if (value && typeof value === "object") {
    for (const [key, v] of Object.entries(value)) findPlaceholders(v, [...path, key], report);
  }
}
