/**
 * Build labeled contact sheets from the incoming photo folders so a human
 * (or Claude) can curate hero shots without opening 100+ originals.
 *
 * Usage: node scripts/contact-sheets.mjs
 * Output: public/images/incoming/_sheets/<safe-name>.jpg
 */
import sharp from "sharp";
import { readdir, mkdir, stat } from "node:fs/promises";
import path from "node:path";

const INCOMING = path.resolve("../interiorscape-assets");
const OUT = path.join(INCOMING, "_sheets");

const IMG_RE = /\.(jpe?g|png|webp)$/i;
const THUMB_W = 320;
const THUMB_H = 240;
const COLS = 4;
const LABEL_H = 22;

/** Folders to sheet: every dir under incoming except _sheets, plus KS Files subdirs. */
async function collectGroups() {
  const groups = [];
  const top = await readdir(INCOMING, { withFileTypes: true });
  for (const ent of top) {
    if (!ent.isDirectory() || ent.name === "_sheets") continue;
    const full = path.join(INCOMING, ent.name);
    if (ent.name === "KS Files" || ent.name === "Kitchenscape & Signature Spaces") {
      const subs = await readdir(full, { withFileTypes: true });
      for (const s of subs) {
        if (s.isDirectory()) groups.push({ name: `${ent.name}--${s.name}`, dir: path.join(full, s.name) });
      }
    } else {
      groups.push({ name: ent.name, dir: full });
    }
  }
  return groups;
}

async function imagesIn(dir) {
  const out = [];
  const walk = async (d) => {
    for (const ent of await readdir(d, { withFileTypes: true })) {
      const p = path.join(d, ent.name);
      if (ent.isDirectory()) await walk(p);
      else if (IMG_RE.test(ent.name)) out.push(p);
    }
  };
  await walk(dir);
  // Skip _low duplicates when a full-res twin exists
  return out.filter((p) => {
    if (!/_low\./i.test(p)) return true;
    return !out.includes(p.replace(/_low\./i, "."));
  });
}

const safe = (s) => s.replace(/[^a-z0-9-]+/gi, "_").slice(0, 80);

async function labelPng(text, width) {
  const esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const svg = `<svg width="${width}" height="${LABEL_H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="#111"/>
    <text x="4" y="16" font-family="Arial" font-size="13" fill="#fff">${esc}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function makeSheet(group) {
  const files = await imagesIn(group.dir);
  if (files.length === 0) return null;
  const cols = Math.min(COLS, files.length);
  const rows = Math.ceil(files.length / cols);
  const W = cols * THUMB_W;
  const H = rows * (THUMB_H + LABEL_H);
  const composites = [];
  for (let i = 0; i < files.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = col * THUMB_W;
    const y = row * (THUMB_H + LABEL_H);
    try {
      const thumb = await sharp(files[i], { failOn: "none" })
        .rotate() // respect EXIF orientation
        .resize(THUMB_W, THUMB_H, { fit: "cover" })
        .jpeg({ quality: 70 })
        .toBuffer();
      composites.push({ input: thumb, left: x, top: y });
      const label = await labelPng(`#${i} ${path.basename(files[i]).slice(0, 38)}`, THUMB_W);
      composites.push({ input: label, left: x, top: y + THUMB_H });
    } catch (e) {
      console.error(`  skip ${files[i]}: ${e.message}`);
    }
  }
  const outFile = path.join(OUT, `${safe(group.name)}.jpg`);
  await sharp({ create: { width: W, height: H, channels: 3, background: "#222" } })
    .composite(composites)
    .jpeg({ quality: 72 })
    .toFile(outFile);
  return { sheet: outFile, count: files.length, files };
}

await mkdir(OUT, { recursive: true });
const groups = await collectGroups();
const manifest = {};
for (const g of groups) {
  const res = await makeSheet(g);
  if (res) {
    manifest[g.name] = res.files.map((f, i) => `#${i} ${path.relative(INCOMING, f)}`);
    console.log(`SHEET ${path.basename(res.sheet)} (${res.count} imgs)`);
  }
}
const { writeFile } = await import("node:fs/promises");
await writeFile(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log("DONE");
