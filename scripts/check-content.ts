import { loadContent } from "../lib/content.ts";

try {
  const { placeholders } = loadContent();
  console.log("✓ Content is valid");
  if (placeholders.length > 0) {
    console.warn(`! ${placeholders.length} placeholder(s) still to fill in:\n${placeholders.map((p) => `  - ${p}`).join("\n")}`);
  }
} catch (error) {
  console.error(`\n${(error as Error).message}\n`);
  process.exit(1);
}
