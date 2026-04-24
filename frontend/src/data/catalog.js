// Product images are served from /product_images/ (Vite public folder)
const img = (filename) => `/product_images/${filename}`

export const CATALOG = [
  { id: "p1",  name: "Quarter-Zip Polo",            brand: "MIRROR.BASIC",   price: 58,  cat: "Tops",     kind: "shirt", tone: "a", tags: ["New", "Bestseller"], image: img("0001_quarter-zip-up-polo-shirt_45263318810815.jpg") },
  { id: "p2",  name: "Striped Polo Shirt",           brand: "MURO",           price: 72,  cat: "Tops",     kind: "shirt", tone: "b", tags: ["AI-Picked"],         image: img("0003_striped-polo-shirt_45263305408703.jpg") },
  { id: "p3",  name: "Knitted Polo Shirt",           brand: "VANTA COUTURE",  price: 198, cat: "Tops",     kind: "shirt", tone: "c", tags: ["Premium"],           image: img("0004_knitted-polo-shirt_45263319204031.jpg") },
  { id: "p4",  name: "Embroidered Polo",             brand: "COLD FRONT",     price: 148, cat: "Tops",     kind: "shirt", tone: "d",                              image: img("0006_embroidered-polo-shirt_45403809775807.jpg") },
  { id: "p5",  name: "Textured Knit Polo",           brand: "MIRROR.BASIC",   price: 128, cat: "Bottoms",  kind: "pants", tone: "a", tags: ["AI-Picked"],         image: img("0007_textured-knit-polo-shirt_45403810300095.jpg") },
  { id: "p6",  name: "Cropped Slogan Polo",          brand: "OUTLINE",        price: 165, cat: "Bottoms",  kind: "pants", tone: "d",                              image: img("0008_cropped-slogan-print-polo-shirt_45220179083455.jpg") },
  { id: "p7",  name: "Textured Polo — Slate",        brand: "RAW LABEL",      price: 118, cat: "Bottoms",  kind: "pants", tone: "b",                              image: img("0010_textured-polo-shirt_45403901362367.jpg") },
  { id: "p8",  name: "Textured Polo — Stone",        brand: "VANTA COUTURE",  price: 220, cat: "Bottoms",  kind: "pants", tone: "c",                              image: img("0011_textured-polo-shirt_45288398520511.jpg") },
  { id: "p9",  name: "Knitted Striped Polo",         brand: "FIELD LAB",      price: 145, cat: "Shoes",    kind: "shoes", tone: "b", tags: ["Trending"],          image: img("0079_knitted-striped-polo-shirt_44835893280959.jpg") },
  { id: "p10", name: "Color-Block Polo",             brand: "NORTH04",        price: 215, cat: "Shoes",    kind: "shoes", tone: "a",                              image: img("0022_color-block-polo-shirt_44929566933183.jpg") },
  { id: "p11", name: "Cable-Knit Polo",              brand: "MIRROR.BASIC",   price: 168, cat: "Shoes",    kind: "shoes", tone: "d",                              image: img("0024_cable-knit-polo-shirt_45194484220095.jpg") },
  { id: "p12", name: "Contrast Knit Polo",           brand: "COLD FRONT",     price: 245, cat: "Shoes",    kind: "shoes", tone: "c",                              image: img("0033_contrast-knit-polo-shirt_45172440432831.jpg") },
  { id: "p13", name: "Slogan Print Polo",            brand: "VANTA COUTURE",  price: 298, cat: "Dresses",  kind: "dress", tone: "c", tags: ["New"],               image: img("0019_slogan-print-polo-shirt_45178891567295.jpg") },
  { id: "p14", name: "Graphic Polo Shirt",           brand: "MURO",           price: 210, cat: "Dresses",  kind: "dress", tone: "a",                              image: img("0058_graphic-polo-shirt.jpg") },
  { id: "p15", name: "Embroidered Slogan Polo",      brand: "OUTLINE",        price: 265, cat: "Dresses",  kind: "dress", tone: "d",                              image: img("0054_embroidered-slogan-print-polo-shirt_45115923005631.jpg") },
  { id: "p16", name: "Label Patch Polo",             brand: "FIELD LAB",      price: 175, cat: "Dresses",  kind: "dress", tone: "b",                              image: img("0072_slogan-print-polo-shirt-with-label-patch_44858605174975.jpg") },
];

export const SAVED_LOOKS = [
  { id: "l1", name: "Monday Editorial",   items: 3, match: 94, garments: ["shirt","pants","shoes"], tone: "a" },
  { id: "l2", name: "Airport Effortless", items: 3, match: 88, garments: ["shirt","pants","shoes"], tone: "b" },
  { id: "l3", name: "Gallery Opening",    items: 2, match: 91, garments: ["dress","shoes"],          tone: "c" },
  { id: "l4", name: "Sunday Basics",      items: 3, match: 82, garments: ["shirt","pants","shoes"], tone: "d" },
  { id: "l5", name: "Late Dinner",        items: 2, match: 96, garments: ["dress","shoes"],          tone: "c" },
  { id: "l6", name: "Studio Day",         items: 3, match: 79, garments: ["shirt","pants","shoes"], tone: "a" },
];
