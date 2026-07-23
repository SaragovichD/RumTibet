// config/build-static.js
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(__dirname, "../src/assets");
const distDir = path.resolve(__dirname, "../dist/assets");

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png"];

async function processFile(srcPath, distPath) {
  const ext = path.extname(srcPath).toLowerCase();

  if (IMAGE_EXTENSIONS.includes(ext)) {
    try {
      await sharp(srcPath).resize({ width: 1920, height: 1080, fit: "contain" }).jpeg({ quality: 80 }).toFile(distPath);
      console.log(`🖼️ Сжато: ${path.basename(distPath)}`);
    } catch (err) {
      console.warn(`⚠️ Не удалось сжать ${path.basename(srcPath)}, копируем исходник:`, err.message);
      fs.copyFileSync(srcPath, distPath);
    }
  } else {
    // Для шрифтов, svg, txt и т.п. — просто копируем
    fs.copyFileSync(srcPath, distPath);
    console.log(`📤 Скопировано: ${path.basename(distPath)}`);
  }
}

async function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn("⚠️ Папка src/assets не найдена. Пропускаем сборку статики.");
    return;
  }

  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      await copyRecursive(srcPath, destPath);
    } else {
      await processFile(srcPath, destPath);
    }
  }
}

export async function build() {
  console.log("📁 Начинаем сборку статики из src/assets...");
  await copyRecursive(srcDir, distDir);
  console.log("✅ Статика готова!");
}

if (process.argv.includes("--run-build")) {
  build()
    .then(() => console.log("🎉 Статика собрана полностью.")) // поменяй текст под каждый файл
    .catch((err) => {
      console.error("💥 Критическая ошибка статики:", err.message);
      process.exit(1);
    });
}
