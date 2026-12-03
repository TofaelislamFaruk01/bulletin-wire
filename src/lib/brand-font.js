import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The masthead typeface (UnifrakturMaguntia, SIL Open Font License), for generated images.
export const brandFont = readFile(join(process.cwd(), "src/assets/UnifrakturMaguntia.ttf"));

export const BRAND = { ink: "#16140f", paper: "#faf8f4", accent: "#c41230" };
