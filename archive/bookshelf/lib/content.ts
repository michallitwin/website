import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

/** Marks a value that is not known yet. The build accepts it, but warns. */
export const PLACEHOLDER = "[PLACEHOLDER]";

const text = z.string().trim().min(1, "must not be empty");
const url = z
  .string()
  .refine((v) => v === PLACEHOLDER || /^(https:\/\/[^\s/]+\.[^\s]+|mailto:[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(v), {
    message: `must be an https:// or mailto: link, or ${PLACEHOLDER}`,
  });
// Spines are lettered with a hand-drawn A-Z font and have limited height.
const spineTitle = text
  .max(9, "must be 9 letters or fewer to fit the spine")
  .regex(/^[A-Za-z]+$/, "may only use the letters A-Z (the spine font has no others)");

const schemas = {
  site: z.strictObject({
    name: text,
    title: text,
    description: text,
    shelfLabel: text,
    envelopeLabel: spineTitle.max(7, "must be 7 letters or fewer to fit the envelope"),
    links: z.array(z.strictObject({ label: text, text, url })).min(1),
  }),
  about: z.strictObject({
    title: spineTitle,
    intro: text,
    facts: z.array(z.strictObject({ label: text, value: text })).min(1),
  }),
  projects: z.strictObject({
    title: spineTitle,
    intro: text,
    projects: z
      .array(
        z.strictObject({
          name: text,
          summary: text,
          highlights: z.array(text).min(1),
          links: z.array(z.strictObject({ label: text, url })),
        }),
      )
      .min(1),
  }),
  resources: z.strictObject({
    title: spineTitle,
    intro: text,
    resources: z
      .array(z.strictObject({ title: text, author: text, status: z.enum(["read", "studying"]), url: url.optional() }))
      .min(1),
  }),
  journey: z.strictObject({
    title: spineTitle,
    intro: text,
    steps: z
      .array(z.strictObject({ title: text, period: text, place: text.optional(), detail: text.optional() }))
      .min(1),
  }),
  now: z.strictObject({
    title: spineTitle,
    intro: text,
    items: z.array(text).min(1),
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
