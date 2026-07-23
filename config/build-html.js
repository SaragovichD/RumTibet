// config/build-html.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import ejs from "ejs";
import { minify as htmlMinify } from "html-minifier";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function build(isProductionOverride) {
  const isProduction = isProductionOverride ?? process.env.NODE_ENV === "production";

  const srcPagesDir = path.resolve(__dirname, "../src/pages");
  const srcDataDir = path.resolve(__dirname, "../src/data");
  const viewsRoot = path.resolve(__dirname, "../src/views");
  const distDir = path.resolve(__dirname, "../dist");

  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  try {
    // 1. Загружаем данные: общий data.json + отдельные файлы
    let globalData = {};
    const globalDataPath = path.join(srcDataDir, "data.json");

    if (fs.existsSync(globalDataPath)) {
      try {
        const raw = fs.readFileSync(globalDataPath, "utf8");
        globalData = JSON.parse(raw);
        console.log("📂 Данные загружены из data.json");
      } catch (e) {
        // Не прерываем всю сборку из‑за одного файла, но логируем
        console.error("❌ Ошибка в data.json:", e.message);
      }
    } else {
      console.warn("⚠️ data.json не найден — рендерим шаблон без общих данных");
    }

    // Загружаем отдельные JSON-файлы
    const extraData = {};
    if (fs.existsSync(srcDataDir)) {
      const files = fs.readdirSync(srcDataDir).filter((f) => f.endsWith(".json") && f !== "data.json");
      for (const file of files) {
        try {
          const key = file.replace(/\.json$/, "");
          const raw = fs.readFileSync(path.join(srcDataDir, file), "utf8");
          extraData[key] = JSON.parse(raw);
          console.log(`📂 Данные загружены: ${key}.json`);
        } catch (e) {
          console.error(`❌ Ошибка в ${file}:`, e.message);
        }
      }
    }

    const renderData = {
      ...globalData,
      ...extraData,
      buildTime: new Date().toISOString(),
      version: process.env.npm_package_version || "1.0.0",
    };

    const files = fs.readdirSync(srcPagesDir).filter((f) => f.endsWith(".ejs"));

    for (const file of files) {
      const srcPath = path.join(srcPagesDir, file);
      const distPath = path.join(distDir, file.replace(".ejs", ".html"));

      const template = fs.readFileSync(srcPath, "utf8");

      let html = ejs.render(template, {
        ...renderData,
        filename: srcPath,
        root: viewsRoot,
      });

      if (isProduction) {
        html = htmlMinify(html, {
          collapseWhitespace: true,
          removeComments: true,
        });
        console.log(`📄 HTML: ${file} → ${distPath} (МИНИФИЦИРОВАН)`);
      } else {
        console.log(`📄 HTML: ${file} → ${distPath}`);
      }

      fs.writeFileSync(distPath, html, "utf8");
    }
  } catch (err) {
    // ГЛАВНОЕ: пробрасываем ошибку наверх, чтобы dev-сервер не умирал
    console.error("❌ Критическая ошибка сборки HTML:", err.message);
    throw err;
  }
}
