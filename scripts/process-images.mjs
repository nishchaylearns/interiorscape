/**
 * Copy + resize curated photos from public/images/incoming into their
 * final web locations. Heroes 2400w, gallery 1600w, q82, EXIF baked.
 *
 * Usage: node scripts/process-images.mjs
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const INC = path.resolve("../interiorscape-assets");
const IMAGES = path.resolve("public/images");

/** dest (relative to public/images) -> { src (relative to incoming), w } */
const PLAN = {
  // Brand & hero
  "brand/logo.jpg": { src: "WhatsApp Image 2026-05-27 at 11.42.02 AMA.jpeg", w: 800 },
  "hero/handle.jpg": { src: "chrome_qKMnJbXiNU.png", w: 2400 },

  // Studio
  "studio/founder.jpg": { src: "WhatsApp Image 2026-05-27 at 11.42.02 AM.jpeg", w: 1200 },
  "studio/showroom-1.jpg": { src: "Kitchenscape & Signature Spaces/Signature Spaces/New videos & Pics/IMG_9435.JPG", w: 2000 },
  "studio/showroom-2.jpg": { src: "Kitchenscape & Signature Spaces/Signature Spaces/New videos & Pics/IMG_9438.JPG", w: 2000 },
  "studio/showroom-3.jpg": { src: "Kitchenscape & Signature Spaces/Signature Spaces/New videos & Pics/IMG_9439.JPG", w: 2000 },
  "studio/samples-1.jpg": { src: "Google images/2022-06-05-7.jpeg", w: 1600 },
  "studio/samples-2.jpg": { src: "Google images/2022-07-13-20.jpeg", w: 1600 },
  "studio/board.jpg": { src: "Google images/2022-07-13-14.jpeg", w: 1600 },
  "studio/annotated-kitchen.jpg": { src: "Google images/2023-01-12.jpeg", w: 2200 },
  "studio/detail-brass.jpg": { src: "KS Files/New/wetransfer_img_20221101_121313-jpg_2022-11-01_1022/IMG_20221101_120258.jpg", w: 2000 },

  // Jumeirah Park
  "work/jumeirah-park/hero.jpg": { src: "Jumeirah Park (Kitchen)/WhatsApp Image 2022-06-24 at 6.44.53 PM.jpeg", w: 2400 },
  "work/jumeirah-park/01.jpg": { src: "Jumeirah Park (Kitchen)/WhatsApp Image 2022-06-24 at 6.44.51 PM (1).jpeg", w: 1600 },
  "work/jumeirah-park/02.jpg": { src: "Jumeirah Park (Kitchen)/WhatsApp Image 2022-06-24 at 6.44.51 PM.jpeg", w: 1600 },
  "work/jumeirah-park/03.jpg": { src: "Jumeirah Park (Kitchen)/WhatsApp Image 2022-06-24 at 6.44.52 PM (1).jpeg", w: 1600 },

  // EMAAR South
  "work/emaar-south/hero.jpg": { src: "KS Files/EMAAR South/20240330_151031.jpg", w: 2400 },
  "work/emaar-south/01.jpg": { src: "KS Files/EMAAR South/20240330_144853.jpg", w: 1600 },
  "work/emaar-south/02.jpg": { src: "KS Files/EMAAR South/20240330_151037.jpg", w: 1600 },
  "work/emaar-south/03.jpg": { src: "KS Files/EMAAR South/20240330_151644.jpg", w: 1600 },
  "work/emaar-south/04.jpg": { src: "KS Files/EMAAR South/20240330_151846.jpg", w: 1600 },

  // JVC Lavender
  "work/jvc-lavender/hero.jpg": { src: "KS Files/JVC/1000351434.jpg", w: 2400 },
  "work/jvc-lavender/01.jpg": { src: "KS Files/JVC/1000351435.jpg", w: 1600 },
  "work/jvc-lavender/02.jpg": { src: "KS Files/JVC/1000351436.jpg", w: 1600 },
  "work/jvc-lavender/03.jpg": { src: "KS Files/JVC/1000351441.jpg", w: 1600 },
  "work/jvc-lavender/04.jpg": { src: "KS Files/JVC/1000351467.jpg", w: 1600 },
  "work/jvc-lavender/05.jpg": { src: "KS Files/JVC/Vanity.jpg", w: 1600 },

  // Private villa (KS "New")
  "work/private-villa/hero.jpg": { src: "KS Files/New/wetransfer_img_20221101_121313-jpg_2022-11-01_1022/IMG_20221101_120012.jpg", w: 2400 },
  "work/private-villa/01.jpg": { src: "KS Files/New/wetransfer_img_20221101_121313-jpg_2022-11-01_1022/IMG_20221101_120214.jpg", w: 1600 },
  "work/private-villa/02.jpg": { src: "KS Files/New/wetransfer_img_20221101_121313-jpg_2022-11-01_1022/IMG_20221101_120236.jpg", w: 1600 },
  "work/private-villa/03.jpg": { src: "KS Files/New/wetransfer_img_20221101_121313-jpg_2022-11-01_1022/IMG_20221101_120809.jpg", w: 1600 },
  "work/private-villa/04.jpg": { src: "KS Files/New/wetransfer_img_20221101_121313-jpg_2022-11-01_1022/IMG_20221101_121300.jpg", w: 1600 },

  // DIP Green Community West
  "work/dip-green-community/hero.jpg": { src: "DIP Green Community West (Kitchen)/WhatsApp Image 2023-04-14 at 12.22.13 PM.jpeg", w: 2400 },
  "work/dip-green-community/01.jpg": { src: "DIP Green Community West (Kitchen)/WhatsApp Image 2023-04-14 at 12.22.13 PM (1).jpeg", w: 1600 },
  "work/dip-green-community/02.jpg": { src: "DIP Green Community West (Kitchen)/WhatsApp Image 2023-04-14 at 12.22.12 PM.jpeg", w: 1600 },
  "work/dip-green-community/03.jpg": { src: "DIP Green Community West (Kitchen)/WhatsApp Image 2023-04-14 at 12.22.14 PM.jpeg", w: 1600 },
  "work/dip-green-community/04.jpg": { src: "DIP Green Community West (Wardrobe)/01.jpg", w: 1600 },

  // Jumeirah Heights
  "work/jumeirah-heights/hero.jpg": { src: "KS Files/JUMIERAH HEIGHTS KITCHEN/NEW KITCHEN/402E36F3-5043-4557-91FE-590379B022F6.jpeg", w: 2400 },
  "work/jumeirah-heights/01.jpg": { src: "KS Files/JUMIERAH HEIGHTS KITCHEN/NEW KITCHEN/47874C37-F96E-4C72-BC38-A8AE9F3843F9.jpeg", w: 1600 },
  "work/jumeirah-heights/02.jpg": { src: "KS Files/JUMIERAH HEIGHTS KITCHEN/NEW KITCHEN/75B7A7A2-69FD-428C-97AC-E81332451915.jpeg", w: 1600 },

  // Le Pont, La Mer
  "work/le-pont-la-mer/hero.jpg": { src: "KS Files/Le Pont - La Mer, Jumeirah (kitchen and Laundry Storage)/Joao Kitchen/DSC_0249.JPG", w: 2400 },
  "work/le-pont-la-mer/01.jpg": { src: "KS Files/Le Pont - La Mer, Jumeirah (kitchen and Laundry Storage)/Joao Kitchen/DSC_0240.JPG", w: 1600 },
  "work/le-pont-la-mer/02.jpg": { src: "KS Files/Le Pont - La Mer, Jumeirah (kitchen and Laundry Storage)/Joao Kitchen/DSC_0257.JPG", w: 1600 },

  // LaVista, Silicon Oasis
  "work/lavista-silicon-oasis/hero.jpg": { src: "LA VISTA/87E86636-4BAF-420D-BE78-9CD5F16D6504.jpeg", w: 2400 },
  "work/lavista-silicon-oasis/01.jpg": { src: "LA VISTA/198B826F-D820-4C0C-B829-974E4F6C20E2.jpeg", w: 1600 },
  "work/lavista-silicon-oasis/02.jpg": { src: "LA VISTA/BEBBD638-D7F5-4E27-9A01-D6038B4648A8.jpeg", w: 1600 },

  // City Walk
  "work/city-walk/hero.jpg": { src: "KS Files/City Walk/Kitchen Cabinet.jpg", w: 2400 },
  "work/city-walk/01.jpg": { src: "KS Files/City Walk/20240506_110317.jpg", w: 1600 },

  // Podium Villa, Executive Tower
  "work/podium-villa/hero.jpg": { src: "KS Files/Podium Villa - Executive Tower/Completed/WhatsApp Image 2025-04-30 at 8.11.33 PM.jpeg", w: 2400 },
  "work/podium-villa/01.jpg": { src: "KS Files/Podium Villa - Executive Tower/Completed/WhatsApp Image 2025-04-30 at 8.11.22 PM.jpeg", w: 1600 },
  "work/podium-villa/02.jpg": { src: "KS Files/Podium Villa - Executive Tower/Completed/WhatsApp Image 2025-04-30 at 8.11.48 PM.jpeg", w: 1600 },

  // Sidra, Dubai Hills
  "work/sidra-dubai-hills/hero.jpg": { src: "KS Files/Sidra - Dubai Hills/wetransfer_1000329475-jpg_2024-09-17_0616/1000329468.jpg", w: 2400 },

  // Pearl Jumeirah
  "work/pearl-jumeirah/hero.jpg": { src: "KS Files/Pearl Jumeirah/WhatsApp Unknown 2025-01-05 at 7.43.23 AM/004.jpg", w: 2400 },
};

let ok = 0, fail = 0;
for (const [dest, { src, w }] of Object.entries(PLAN)) {
  const destAbs = path.join(IMAGES, dest);
  await mkdir(path.dirname(destAbs), { recursive: true });
  try {
    const img = sharp(path.join(INC, src), { failOn: "none" }).rotate();
    const meta = await img.metadata();
    const width = Math.min(w, meta.width ?? w);
    await img.resize({ width, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(destAbs);
    ok++;
  } catch (e) {
    console.error(`FAIL ${dest} <- ${src}: ${e.message}`);
    fail++;
  }
}
console.log(`done: ${ok} ok, ${fail} failed`);
