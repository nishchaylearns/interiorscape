import sharp from "sharp";

const TEX = "C:/Users/hp/Desktop/CLAUDE/SESSIONS/interiorscape-assets/wood-tex";
const OUT = "C:/Users/hp/Desktop/CLAUDE/SESSIONS/interiorscape/public/images/materials/wood";
const W = 900, H = 1200;

// slug → [assetId, modulate, optional tint hex]
// tint recolors the grain toward the veneer's tone while keeping the figure
const veneers = {
  "walnut-crown":           ["Wood034",  { brightness: 0.96, saturation: 1.0 }, null],
  "walnut-half-crown":      ["Wood026",  { brightness: 1.05, saturation: 0.95 }, null],
  "walnut":                 ["Wood030",  { brightness: 1.06, saturation: 1.05 }, null],
  "random-smoked-walnut":   ["Wood027",  { brightness: 0.85, saturation: 0.9 }, null],
  "pewter-oak-crown":       ["Wood067",  { brightness: 0.78, saturation: 0.45 }, null],
  "wenge":                  ["Wood028",  { brightness: 0.82, saturation: 0.7 }, null],
  "dark-wenge":             ["Wood029",  { brightness: 0.62, saturation: 0.6 }, null],
  "west-indies-palm-tree":  ["Wood033",  { brightness: 0.85, saturation: 0.85 }, null],
  "ebony-dark-green":       ["Wood084A", { brightness: 0.7,  saturation: 0.4 }, "#4B4A34"],
  "balinese-brown-vine":    ["Wood017",  { brightness: 0.92, saturation: 0.95 }, null],
  "midnight-birch":         ["Wood090A", { brightness: 0.8,  saturation: 0.35 }, "#6B635D"],
  "metallic-grey-silkwood": ["Wood093",  { brightness: 0.9,  saturation: 0.25 }, "#6E6862"],
  "romano-grigio-dark":     ["Wood058",  { brightness: 0.95, saturation: 0.45 }, "#9B8D7C"],
  "stormy-grey":            ["Wood094",  { brightness: 0.85, saturation: 0.3 }, "#7A6D5F"],
};

for (const [slug, [id, mod, tint]] of Object.entries(veneers)) {
  try {
    let p = sharp(`${TEX}/${id}/${id}_1K-JPG_Color.jpg`)
      .resize(W, H, { fit: "cover" })
      .modulate(mod);
    if (tint) p = p.tint(tint);
    await p.jpeg({ quality: 82 }).toFile(`${OUT}/${slug}.jpg`);
    console.log("wood/" + slug + "  <- " + id + (tint ? " tinted " + tint : ""));
  } catch (e) {
    console.log("FAIL " + slug + ": " + e.message.slice(0, 70));
  }
}
