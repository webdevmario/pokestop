/**
 * Vendors a curated slice of OpenMoji into public/art/openmoji/.
 *
 * OpenMoji is CC BY-SA 4.0: the files stay as published, and
 * public/art/openmoji/ATTRIBUTION.md carries the credit. Re-run after editing
 * CATALOG; it only writes files that are missing or changed.
 *
 *   node scripts/fetch-openmoji.mjs
 */
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";

const BASE =
  "https://raw.githubusercontent.com/hfg-gmuend/openmoji/master/color/svg";
const OUT = path.join(process.cwd(), "public", "art", "openmoji");

/**
 * role drives how the composer uses a prop:
 *   landmark - a few per plate, very large, anchors the eye
 *   canopy   - trees and tall masses
 *   shrub    - bushes, mid-height cover; these do most of the hiding
 *   detail   - ground-level clutter
 * cluster groups props that should appear together in a patch.
 */
const CATALOG = [
  { code: "1F332", name: "evergreen",   role: "canopy",   ratio: 1.35 },
  { code: "1F333", name: "deciduous",   role: "canopy",   ratio: 1.1 },
  { code: "1F334", name: "palm",        role: "canopy",   ratio: 1.2 },
  { code: "1F6D6", name: "hut",         role: "landmark", ratio: 0.9 },
  { code: "1F3D5", name: "tent",        role: "landmark", ratio: 0.85 },
  { code: "26F2",  name: "fountain",    role: "landmark", ratio: 1.0 },
  { code: "1FAA8", name: "rock",        role: "shrub",    ratio: 0.85 },
  { code: "1FAB5", name: "log",         role: "shrub",    ratio: 0.7 },
  { code: "1F33F", name: "herb",        role: "shrub",    ratio: 1.0, cluster: "greens" },
  { code: "2618",  name: "shamrock",    role: "detail",   ratio: 1.0, cluster: "greens" },
  { code: "1F340", name: "clover",      role: "detail",   ratio: 1.0, cluster: "greens" },
  { code: "1F331", name: "seedling",    role: "detail",   ratio: 1.0, cluster: "greens" },
  { code: "1F33E", name: "grass",       role: "detail",   ratio: 1.0, cluster: "greens" },
  { code: "1F337", name: "tulip",       role: "detail",   ratio: 1.1, cluster: "blooms" },
  { code: "1F338", name: "blossom",     role: "detail",   ratio: 1.0, cluster: "blooms" },
  { code: "1F339", name: "rose",        role: "detail",   ratio: 1.1, cluster: "blooms" },
  { code: "1F33A", name: "hibiscus",    role: "detail",   ratio: 1.0, cluster: "blooms" },
  { code: "1F33B", name: "sunflower",   role: "detail",   ratio: 1.0, cluster: "blooms" },
  { code: "1F33C", name: "daisy",       role: "detail",   ratio: 1.0, cluster: "blooms" },
  { code: "1F344", name: "mushroom",    role: "detail",   ratio: 1.0, cluster: "fungi" },
  { code: "1F341", name: "maple-leaf",  role: "detail",   ratio: 1.0, cluster: "litter" },
  { code: "1F342", name: "fallen-leaf", role: "detail",   ratio: 1.0, cluster: "litter" },
  { code: "1F343", name: "leaf",        role: "detail",   ratio: 1.0, cluster: "litter" },
  { code: "1F98B", name: "butterfly",   role: "detail",   ratio: 1.0, cluster: "bugs" },
  { code: "1F41E", name: "ladybug",     role: "detail",   ratio: 1.0, cluster: "bugs" },
  { code: "1F41B", name: "caterpillar", role: "detail",   ratio: 1.0, cluster: "bugs" },
];

async function unchanged(file, body) {
  try {
    return (await readFile(file, "utf8")) === body;
  } catch {
    return false;
  }
}

await mkdir(OUT, { recursive: true });

let written = 0;
for (const entry of CATALOG) {
  const res = await fetch(`${BASE}/${entry.code}.svg`);
  if (!res.ok) {
    console.error(`!! ${entry.code} ${entry.name}: HTTP ${res.status}`);
    continue;
  }
  const body = await res.text();
  const file = path.join(OUT, `${entry.name}.svg`);
  if (await unchanged(file, body)) continue;
  await writeFile(file, body, "utf8");
  written++;
}

await writeFile(
  path.join(OUT, "manifest.json"),
  JSON.stringify(
    {
      _meta: {
        fetchedAt: new Date().toISOString(),
        source: "https://github.com/hfg-gmuend/openmoji",
        license: "CC BY-SA 4.0",
      },
      props: CATALOG.map(({ code, name, role, ratio, cluster }) => ({
        code,
        name,
        role,
        ratio,
        ...(cluster ? { cluster } : {}),
        src: `/art/openmoji/${name}.svg`,
      })),
    },
    null,
    2
  ) + "\n",
  "utf8"
);

await writeFile(
  path.join(OUT, "ATTRIBUTION.md"),
  `# OpenMoji\n\nThe SVG files in this folder are from [OpenMoji](https://openmoji.org),\nthe open-source emoji and icon project, and are used unmodified.\n\nLicense: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)\n\nRefresh with \`node scripts/fetch-openmoji.mjs\`.\n`,
  "utf8"
);

console.log(`OpenMoji: ${written} file(s) written, ${CATALOG.length} in manifest.`);
