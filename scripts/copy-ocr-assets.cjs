/* Copies the OCR runtime files from node_modules into public/.
 * The vendored copies (public/tesseract/*.wasm, public/tesseract/*.wasm.js,
 * public/tessdata/*.gz) are NOT committed to the repo: they are large files
 * that already ship inside the tesseract.js-core and @tesseract.js-data/eng
 * packages. Runs automatically after every `npm ci` / `npm install`
 * (postinstall), so Railway, Vercel and local checkouts all get them before
 * `npm run build` copies public/ into dist/. The app itself is unchanged: it
 * still loads the worker from /tesseract, the core from /tesseract and
 * language data from /tessdata, exactly as before. */
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");

const COPIES = [
  // [source inside node_modules, destination inside public/]
  ["tesseract.js-core/tesseract-core-lstm.wasm", "tesseract/tesseract-core-lstm.wasm"],
  ["tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm", "tesseract/tesseract-core-relaxedsimd-lstm.wasm"],
  ["tesseract.js-core/tesseract-core-simd-lstm.wasm", "tesseract/tesseract-core-simd-lstm.wasm"],
  ["tesseract.js-core/tesseract-core-lstm.wasm.js", "tesseract/tesseract-core-lstm.wasm.js"],
  ["tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js", "tesseract/tesseract-core-relaxedsimd-lstm.wasm.js"],
  ["tesseract.js-core/tesseract-core-simd-lstm.wasm.js", "tesseract/tesseract-core-simd-lstm.wasm.js"],
  ["@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", "tessdata/eng.traineddata.gz"]
];

let copied = 0;
for (const [from, to] of COPIES) {
  const src = path.join(root, "node_modules", from);
  const dst = path.join(root, "public", to);
  if (!fs.existsSync(src)) {
    console.error("copy-ocr-assets: missing " + src + " — run npm ci first.");
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  copied += 1;
}
console.log("copy-ocr-assets: copied " + copied + " OCR runtime files into public/.");
