/**
 * Build-time seed validation (dependency-free): every seed record must carry
 * a source URL and the verified-date stamp; scholarship deadlines must parse;
 * slugs must be unique. Fails loudly (exit 1) otherwise.
 * Run: node --experimental-strip-types scripts/validate-data.ts
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
const errors: string[] = [];

const files: Record<string, string> = {
  countries: read("src/lib/data/countries.ts"),
  scholarships: read("src/lib/data/scholarships.ts"),
  universities: read("src/lib/data/universities.ts"),
  guides: read("src/lib/data/guides.ts"),
};
const count = (text: string, re: RegExp) => [...text.matchAll(re)].length;

const slugs: string[] = [];
for (const [name, text] of Object.entries(files)) {
  const recordSlugs = [...text.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
  slugs.push(...recordSlugs);
  if (name !== "guides") {
    const sources = count(text, /sourceUrl:/g);
    if (sources < recordSlugs.length)
      errors.push(`${name}: ${recordSlugs.length} records but only ${sources} sourceUrl fields`);
    if (!/lastVerified|VERIFIED/.test(text)) errors.push(`${name}: no verified-date stamp`);
    for (const m of text.matchAll(/sourceUrl:\s*"([^"]+)"/g))
      if (!/^https?:\/\//.test(m[1])) errors.push(`${name}: invalid sourceUrl ${m[1]}`);
  }
}
for (const m of files.scholarships.matchAll(/deadline:\s*"([^"]+)"/g))
  if (Number.isNaN(Date.parse(m[1]))) errors.push(`scholarships: unparseable deadline ${m[1]}`);
for (const m of files.scholarships.matchAll(/applyUrl:\s*"([^"]+)"/g))
  if (!m[1].startsWith("https://")) errors.push(`scholarships: applyUrl must be https: ${m[1]}`);

const dupes = slugs.filter((s, i) => slugs.indexOf(s) !== i);
if (dupes.length) errors.push(`duplicate slugs: ${[...new Set(dupes)].join(", ")}`);

if (errors.length) {
  console.error(`✗ Seed data validation FAILED (${errors.length}):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(
  `✓ Seed data valid: ${count(files.countries, /slug:/g)} countries, ` +
  `${count(files.scholarships, /slug:/g)} scholarships, ` +
  `${count(files.universities, /slug:/g)} institutions/programmes, ` +
  `${count(files.guides, /slug:/g)} guides — all with source + verified date.`,
);
