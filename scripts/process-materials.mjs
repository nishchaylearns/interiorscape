import sharp from "sharp";
import path from "path";

const SCRATCH = "C:/Users/hp/AppData/Local/Temp/claude/C--Users-hp-Desktop-CLAUDE-SESSIONS/a45a814d-f919-460e-aa1d-d152f7d9e5f4/scratchpad/stone";
const ASSETS = "C:/Users/hp/Desktop/CLAUDE/SESSIONS/interiorscape-assets";
const OUT = "C:/Users/hp/Desktop/CLAUDE/SESSIONS/interiorscape/public/images/materials";
const W = 900, H = 1200;

const jobs = [];

// ---- STONE: flat slab extracts ----
const stoneFlat = {
  "statuario-reale": "x_statuario-reale_p15_1.png",
  "calacatta-oro": "calacatta-oro_p18_1.png",
  "sahara-noir": "sahara-noir_p31_1.png",
  "taj-mahal": "taj-mahal_p33_1.png",
  "breccia-argentum": "breccia-argentum_p24_1.png",
  "macchia-antica": "macchia-antica_p21_1.png",
  "panda-white": "panda-white_p13_0.png",
  "metal-corten": "x_metal-corten_p45_1.png",
};
for (const [slug, file] of Object.entries(stoneFlat)) {
  jobs.push(async () => {
    await sharp(path.join(SCRATCH, file))
      .resize(W, H, { fit: "cover", position: "attention" })
      .jpeg({ quality: 82 })
      .toFile(path.join(OUT, "stone", slug + ".jpg"));
    return "stone/" + slug;
  });
}

// ---- STONE: right-strip crops from rendered spreads (3260x2105) ----
const stripCrops = {
  "dubai-gold": "rend_dubai-gold_p11.png",
  "calacatta-viola": "rend_calacatta-viola_p20.png",
  "patagonia": "rend_patagonia_p22.png",
};
for (const [slug, file] of Object.entries(stripCrops)) {
  jobs.push(async () => {
    await sharp(path.join(SCRATCH, file))
      .extract({ left: 2320, top: 90, width: 900, height: 1980 })
      .resize(W, H, { fit: "cover" })
      .jpeg({ quality: 82 })
      .toFile(path.join(OUT, "stone", slug + ".jpg"));
    return "stone/" + slug;
  });
}

// ---- WOOD: center crops of the sample photos (avoid label bottom-right & sleeve edges) ----
const wood = {
  "pewter-oak-crown": "WhatsApp Image 2026-07-01 at 10.20.21 AM.jpeg",
  "random-smoked-walnut": "WhatsApp Image 2026-07-01 at 10.24.16 AM.jpeg",
  "wenge": "WhatsApp Image 2026-07-01 at 10.20.38 AM.jpeg",
  "dark-wenge": "WhatsApp Image 2026-07-01 at 10.20.49 AM.jpeg",
  "west-indies-palm-tree": "WhatsApp Image 2026-07-01 at 10.20.57 AM.jpeg",
  "ebony-dark-green": "WhatsApp Image 2026-07-01 at 10.21.29 AM.jpeg",
  "balinese-brown-vine": "WhatsApp Image 2026-07-01 at 10.21.44 AM.jpeg",
  "walnut-crown": "WhatsApp Image 2026-07-01 at 10.21.59 AM.jpeg",
  "walnut-half-crown": "WhatsApp Image 2026-07-01 at 10.22.24 AM.jpeg",
  "walnut": "WhatsApp Image 2026-07-01 at 10.22.29 AM.jpeg",
  "midnight-birch": "WhatsApp Image 2026-07-01 at 10.22.54 AM.jpeg",
  "metallic-grey-silkwood": "WhatsApp Image 2026-07-01 at 10.23.18 AM.jpeg",
  "romano-grigio-dark": "WhatsApp Image 2026-07-01 at 10.23.25 AM.jpeg",
  "stormy-grey": "WhatsApp Image 2026-07-01 at 10.23.49 AM.jpeg",
};
for (const [slug, file] of Object.entries(wood)) {
  jobs.push(async () => {
    const img = sharp(path.join(ASSETS, file));
    const meta = await img.metadata();
    // central-left region: skip sleeve edges and the bottom-right label
    const left = Math.round(meta.width * 0.10);
    const top = Math.round(meta.height * 0.16);
    const width = Math.round(meta.width * 0.58);
    const height = Math.round(meta.height * 0.52);
    await img
      .extract({ left, top, width, height })
      .resize(W, H, { fit: "cover" })
      .modulate({ brightness: 1.04 })
      .jpeg({ quality: 82 })
      .toFile(path.join(OUT, "wood", slug + ".jpg"));
    return "wood/" + slug;
  });
}

const results = [];
for (const j of jobs) {
  try { results.push(await j()); }
  catch (e) { results.push("FAIL: " + e.message.slice(0, 80)); }
}
console.log(results.join("\n"));
