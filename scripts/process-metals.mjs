import sharp from "sharp";

const TEX = "C:/Users/hp/Desktop/CLAUDE/SESSIONS/interiorscape-assets/metal-tex";
const OUT = "C:/Users/hp/Desktop/CLAUDE/SESSIONS/interiorscape/public/images/materials/metal";
const W = 900, H = 1200;

// slug → [assetId, modulate tweaks]
const metals = {
  "gold":                    ["Metal042A", { brightness: 1.02, saturation: 1.05 }],
  "champagne-gold":          ["Metal048A", { brightness: 1.12, saturation: 0.72 }],
  "brushed-gold":            ["Metal007",  { brightness: 1.0,  saturation: 1.1 }],
  "rose-gold":               ["Metal047A", { brightness: 1.06, saturation: 0.85 }],
  "bronze":                  ["Metal008",  { brightness: 0.92, saturation: 1.05 }],
  "gunmetal-grey":           ["Metal063",  { brightness: 0.95, saturation: 0.6 }],
  "brushed-stainless-steel": ["Metal012",  { brightness: 1.05, saturation: 0.55 }],
  "matte-black":             ["Metal028",  { brightness: 0.8,  saturation: 0.5 }],
  "polished-black":          ["Metal046A", { brightness: 0.85, saturation: 0.6 }],
};

for (const [slug, [id, mod]] of Object.entries(metals)) {
  try {
    await sharp(`${TEX}/${id}/${id}_1K-JPG_Color.jpg`)
      .resize(W, H, { fit: "cover" })
      .modulate(mod)
      .jpeg({ quality: 82 })
      .toFile(`${OUT}/${slug}.jpg`);
    console.log("metal/" + slug + "  <- " + id);
  } catch (e) {
    console.log("FAIL " + slug + ": " + e.message.slice(0, 70));
  }
}
