import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(__dirname, "../src/assets");
const distDir = path.resolve(__dirname, "../dist/assets");

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png"];

async function processImage(srcPath, distPathBase) {
  const ext = path.extname(srcPath).toLowerCase();
  const basename = path.basename(srcPath, ext);
  const dir = path.dirname(distPathBase);

  // Создаём папку, если вдруг её нет
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  try {
    // 1. JPG — фолбэк для старых браузеров
    await sharp(srcPath)
      .resize({ width: 1920, height: 1080, fit: "contain" })
      .jpeg({ quality: 80 })
      .toFile(path.join(dir, `${basename}.jpg`));
    console.log(`🖼️ JPG: ${basename}.jpg`);

    // 2. WebP — основной современный формат
    await sharp(srcPath)
      .resize({ width: 1920, height: 1080, fit: "contain" })
      .webp({ quality: 75 })
      .toFile(path.join(dir, `${basename}.webp`));
    console.log(`🖼️ WebP: ${basename}.webp`);

    // 3. AVIF — самый лёгкий формат (если sharp поддерживает на твоей системе)
    try {
      await sharp(srcPath)
        .resize({ width: 1920, height: 1080, fit: "contain" })
        .avif({ quality: 75 })
        .toFile(path.join(dir, `${basename}.avif`));
      console.log(`🖼️ AVIF: ${basename}.avif`);
    } catch (avifErr) {
      // AVIF может не работать локально, если нет libaom/libavif — это нормально
      console.warn(`⚠️ AVIF не удалось создать для ${basename}: ${avifErr.message}`);
    }
  } catch (err) {
    console.warn(`⚠️ Не удалось обработать изображение ${basename}, копируем исходник:`, err.message);
    fs.copyFileSync(srcPath, path.join(dir, path.basename(srcPath)));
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
      const ext = path.extname(entry.name).toLowerCase();

      if (IMAGE_EXTENSIONS.includes(ext)) {
        // Для картинок — отдельная логика конвертации
        await processImage(srcPath, destPath);
      } else {
        // Шрифты, SVG, JSON, TXT и т.п. — просто копируем
        fs.copyFileSync(srcPath, destPath);
        console.log(`📤 Скопировано: ${path.basename(destPath)}`);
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
