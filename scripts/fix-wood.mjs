import sharp from "sharp";
const TEX = "C:/Users/hp/Desktop/CLAUDE/SESSIONS/interiorscape-assets/wood-tex";
const OUT = "C:/Users/hp/Desktop/CLAUDE/SESSIONS/interiorscape/public/images/materials/wood";
const W = 900, H = 1200;

const fixes = {
  // pale pine → proper walnut brown, keep the figure via tint
  "walnut-crown":          ["Wood034",    { brightness: 0.82, saturation: 0.9 }, "#8A6B4D"],
  // striped dark bamboo ≈ palm figuring
  "west-indies-palm-tree": ["Bamboo001C", { brightness: 0.92, saturation: 0.95 }, null],
  // too pale — pull down toward the real sample's brown
  "balinese-brown-vine":   ["Wood017",    { brightness: 0.78, saturation: 1.08 }, null],
  // lift slightly so the grain reads
  "wenge":                 ["Wood028",    { brightness: 0.95, saturation: 0.75 }, null],
};
for (const [slug, [id, mod, tint]] of Object.entries(fixes)) {
  let p = sharp(`${TEX}/${id}/${id}_1K-JPG_Color.jpg`).resize(W, H, { fit: "cover" }).modulate(mod);
  if (tint) p = p.tint(tint);
  await p.jpeg({ quality: 82 }).toFile(`${OUT}/${slug}.jpg`);
  console.log("fixed wood/" + slug + " <- " + id);
}
