// config/build-clean.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, "../dist");

export function clean() {
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
    console.log("🧹 Папка dist очищена");
  }
  fs.mkdirSync(distDir, { recursive: true });
}

if (import.meta.url.endsWith("build-clean.js")) {
  clean();
}
