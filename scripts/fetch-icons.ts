/**
 * Downloads icons listed in src/icons/icons.manifest.json from SVG Repo (https://www.svgrepo.com)
 * and records each icon's licence + collection so attribution can be kept up to date.
 *
 * Usage: npm run icons:fetch [-- --force]
 * Files written: src/icons/svg/<name>.svg and src/icons/icons.json
 */
import { mkdir, readFile, writeFile, access } from "fs/promises";
import { join } from "path";

type ManifestEntry = { id: number; slug: string };
type Manifest = Record<string, ManifestEntry>;
export type IconMeta = { id: number; slug: string; url: string; page: string; license: string; collection: string; mono: boolean; bytes: number };

const ROOT = process.cwd();
const SVG_DIR = join(ROOT, "src", "icons", "svg");
const META_FILE = join(ROOT, "src", "icons", "icons.json");
const MANIFEST = join(ROOT, "src", "icons", "icons.manifest.json");
const UA = "DailyTools icon fetcher (local build script)";
const DELAY_MS = 600;

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const exists = (p: string) => access(p).then(() => true).catch(() => false);

function licenseName(url: string): string {
  const m = /#(.+)$/.exec(url);
  return m ? decodeURIComponent(m[1]).replace(/\+/g, " ") : url || "unknown";
}
function isMonochrome(svg: string): boolean {
  const colors = new Set<string>();
  for (const m of svg.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{3,8})"/g)) colors.add(m[1].toLowerCase());
  return colors.size <= 1;
}

async function main() {
  const force = process.argv.includes("--force");
  const manifest = JSON.parse(await readFile(MANIFEST, "utf8")) as Manifest;
  await mkdir(SVG_DIR, { recursive: true });
  const meta: Record<string, IconMeta> = (await exists(META_FILE)) ? JSON.parse(await readFile(META_FILE, "utf8")) : {};

  for (const [name, entry] of Object.entries(manifest)) {
    if (name.startsWith("_")) continue;
    const file = join(SVG_DIR, `${name}.svg`);
    const url = `https://www.svgrepo.com/show/${entry.id}/${entry.slug}.svg`;
    const page = `https://www.svgrepo.com/svg/${entry.id}/${entry.slug}`;
    if (!force && (await exists(file)) && meta[name]?.id === entry.id) { console.log(`skip  ${name} (already downloaded)`); continue; }

    const svgRes = await fetch(url, { headers: { "User-Agent": UA } });
    if (!svgRes.ok) { console.error(`FAIL  ${name}: ${svgRes.status} ${url}`); continue; }
    const svg = await svgRes.text();
    if (!svg.trim().startsWith("<svg")) { console.error(`FAIL  ${name}: not an SVG`); continue; }
    await writeFile(file, svg, "utf8");
    await sleep(DELAY_MS);

    let license = "unknown", collection = "";
    try {
      const pageRes = await fetch(page, { headers: { "User-Agent": UA } });
      if (pageRes.ok) {
        const html = await pageRes.text();
        license = licenseName(/itemProp="license" content="([^"]+)"/.exec(html)?.[1] ?? "");
        collection = /from ([A-Za-z0-9 \-]+?) Collection/.exec(html)?.[1] ?? "";
      }
    } catch { /* licence stays unknown; review manually */ }
    await sleep(DELAY_MS);

    meta[name] = { id: entry.id, slug: entry.slug, url, page, license, collection, mono: isMonochrome(svg), bytes: svg.length };
    console.log(`ok    ${name}  ${entry.id}/${entry.slug}  licence=${license}  mono=${meta[name].mono}`);
  }

  await writeFile(META_FILE, JSON.stringify(meta, null, 2) + "\n", "utf8");

  const rows = Object.entries(meta).map(([name, m]) =>
    `| \`${name}\` | [${m.id}/${m.slug}](${m.page}) | ${m.collection || "—"} | ${m.license || "unknown"} |`);
  const attribution = `# Icon attribution

Icons in this project are sourced from [SVG Repo](https://www.svgrepo.com) and bundled locally
(no hotlinking). Each icon keeps the licence shown on its SVG Repo page — see
<https://www.svgrepo.com/page/licensing/>. Icons under the "SVG Repo" licence need no attribution;
CC BY icons require credit; avoid CC BY-NC and Logo-licensed icons.

Regenerate this file with \`npm run icons:fetch\`.

| Icon | Source | Collection | Licence |
| --- | --- | --- | --- |
${rows.join("\n")}
`;
  await writeFile(join(ROOT, "src", "icons", "ATTRIBUTION.md"), attribution, "utf8");
  console.log(`\nWrote ${Object.keys(meta).length} icons to src/icons/svg, metadata to src/icons/icons.json and src/icons/ATTRIBUTION.md`);
}
main().catch(e => { console.error(e); process.exit(1); });
