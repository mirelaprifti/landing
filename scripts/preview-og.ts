import { mkdirSync, writeFileSync } from "node:fs";
import { cards } from "../src/og/cards";
import { generateOgImage } from "../src/og/og-image";

const slug = process.argv[2] ?? "home";
const card = cards.get(slug === "home" ? "index" : slug);
if (!card) throw new Error(`No social preview for ${slug}`);

mkdirSync("dist", { recursive: true });
writeFileSync("dist/og-preview.png", generateOgImage(card));
console.log("Written to dist/og-preview.png");
