/**
 * Regenerates public/words.txt from the MIT-licensed `an-array-of-english-words` package.
 * Usage: npm run dict:build
 */
import { writeFileSync } from "fs";
import { join } from "path";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const words: string[] = require("an-array-of-english-words");

const clean = [...new Set(words.map(w => String(w).toLowerCase().trim()).filter(w => /^[a-z]{2,20}$/.test(w)))].sort();
writeFileSync(join(process.cwd(), "public", "words.txt"), clean.join("\n") + "\n", "utf8");
console.log(`Wrote ${clean.length} words to public/words.txt`);
