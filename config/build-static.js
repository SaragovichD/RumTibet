import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(__dirname, "../src/assets");
const distDir = path.resolve(__dirname, "../dist/assets");

// Обрабатываем как фото и конвертируем: JPG, JPEG, PNG (но только если НЕ в папке png)
const PHOTO_EXTENSIONS = [".jpg", ".jpeg", ".png"];

async function processPhoto(srcPath, destDir, basename) {
  try {
    // 1. JPG (фолбэк)
    await sharp(srcPath)
      .resize({ width: 1920, fit: "cover" })
      .jpeg({ quality: 80 })
      .toFile(path.join(destDir, `${basename}.jpg`));
    console.log(`🖼️ JPG: ${basename}.jpg`);

    // 2. WebP (основной)
    await sharp(srcPath)
      .resize({ width: 1920, fit: "cover" })
      .webp({ quality: 75 })
      .toFile(path.join(destDir, `${basename}.webp`));
    console.log(`🖼️ WebP: ${basename}.webp`);

    // 3. AVIF (премиум)
    try {
      await sharp(srcPath)
        .resize({ width: 1920, fit: "cover" })
        .avif({ quality: 75 })
        .toFile(path.join(destDir, `${basename}.avif`));
      console.log(`🖼️ AVIF: ${basename}.avif`);
    } catch (avifErr) {
      console.warn(`⚠️ AVIF недоступен для ${basename}: ${avifErr.message}`);
    }
  } catch (err) {
    console.error(`💥 Ошибка конвертации ${basename}:`, err.message);
    fs.copyFileSync(srcPath, path.join(destDir, basename + path.extname(srcPath)));
    console.warn("⚠️ Фото скопировано как есть из-за ошибки.");
  }
}

async function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn("⚠️ Папка src/assets не найдена.");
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
      const ext = path.extname(entry.name).toLowerCase();
      const basename = path.basename(entry.name, ext);

      // ГЛАВНОЕ ПРАВИЛО: если папка называется "png" → просто копируем всё внутри
      if (path.basename(src) === "png") {
        fs.copyFileSync(srcPath, destPath);
        console.log(`📤 PNG-графика (скопировано): ${entry.name}`);
        continue;
      }

      // Если это фото (в т.ч. PNG) и НЕ в папке png → конвертируем
      if (PHOTO_EXTENSIONS.includes(ext)) {
        const targetDir = path.dirname(destPath);
        if (!fs.existsSync(targetDir)) {
          fs.mkdirSync(targetDir, { recursive: true });
        }
        await processPhoto(srcPath, targetDir, basename);
      } 
      // Всё остальное (svg, woff, txt и т.п.) → просто копируем
      else {
        fs.copyFileSync(srcPath, destPath);
        console.log(`📤 Скопировано: ${entry.name}`);
      }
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
    .then(() => console.log("🎉 Статика собрана полностью."))
    .catch((err) => {
      console.error("💥 Критическая ошибка статики:", err.message);
      process.exit(1);
    });
}
