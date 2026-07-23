// config/build-css.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import * as sass from "sass";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcFile = path.resolve(__dirname, "../src/styles/styles.scss");
const distDir = path.resolve(__dirname, "../dist/css");

const isProduction = process.env.NODE_ENV === "production";

export async function build(isProductionOverride) {
  const useProd = isProductionOverride ?? isProduction;

  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  try {
    // sass.compile просто превращает SCSS в чистый CSS
    const result = sass.compile(srcFile, {
      style: useProd ? "compressed" : "expanded",
      sourceMap: !useProd,
    });

    const distFile = path.join(distDir, "styles.css");
    fs.writeFileSync(distFile, result.css);

    if (useProd) {
      console.log(`📄 CSS: styles.scss → styles.css (МИНИФИЦИРОВАН)`);
    } else {
      console.log(`📄 CSS: styles.scss → styles.css`);
    }
  } catch (err) {
    console.error("❌ Ошибка компиляции CSS:", err.message);
    // process.exit(1);
    throw err;
  }
}

if (process.argv.includes("--run-build")) {
  build()
    .then(() => console.log("🎉 CSS собран полностью."))
    .catch((err) => {
      console.error("💥 Ошибка CSS:", err.message);
      process.exit(1);
    });
}
