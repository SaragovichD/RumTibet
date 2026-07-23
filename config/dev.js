// config/dev.js
import dotenv from "dotenv";
import chokidar from "chokidar";
import path from "path";
import { fileURLToPath } from "url";
import browserSync from "browser-sync";
import fs from "fs";

// 1. Ставим NODE_ENV по умолчанию
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = "development";
}

const devMode = process.env.NODE_ENV === "development";
dotenv.config();

import { build as buildHtml } from "./build-html.js";
import { build as buildCss } from "./build-css.js";
import { build as buildJs } from "./build-js.js";
import { build as buildStatic } from "./build-static.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../");
const distDir = path.resolve(rootDir, "dist");
const srcRoot = path.resolve(rootDir, "src");

// 2. Порты: из .env или дефолтные
const defaultPort = 8080;
const defaultBsPort = 8081;

const portExpress = parseInt(process.env.PORT, 10) || defaultPort;
const portBs = parseInt(process.env.WSPORT, 10) || defaultBsPort;

console.log(`📂 [CONFIG] Root: ${rootDir}`);
console.log(`📂 [CONFIG] Dist: ${distDir}`);
console.log(`📂 [CONFIG] Src: ${srcRoot}`);
console.log(`🔌 [PORT] Backend: ${portExpress}`);
console.log(`🔌 [PORT] BrowserSync: ${portBs}`);

if (!fs.existsSync(srcRoot)) {
  console.error("💥 КРИТИЧЕСКАЯ ОШИБКА: Папка src не найдена!");
  process.exit(1);
}

const envPath = path.join(rootDir, ".env");
const hasEnvFile = fs.existsSync(envPath);

let httpsOptions = false;

if (hasEnvFile) {
  // Только если .env существует, проверяем пути и сами файлы
  const keyPathRelative = process.env.HTTPS_KEY_PATH || "";
  const certPathRelative = process.env.HTTPS_CERT_PATH || "";

  if (keyPathRelative && certPathRelative) {
    const keyPath = path.resolve(rootDir, keyPathRelative);
    const certPath = path.resolve(rootDir, certPathRelative);

    if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
      httpsOptions = { key: keyPath, cert: certPath };
      console.log("✅ [HTTPS] .env найден, сертификаты есть → запускаем по HTTPS.");
    } else {
      console.warn("⚠️ [HTTPS] .env есть, но файлы сертификатов не найдены. Запуск по HTTP.");
    }
  } else {
    console.log("ℹ️ [HTTPS] .env есть, но пути к сертификатам не заданы. Запуск по HTTP.");
  }
} else {
  // Если .env вообще нет — сразу HTTP, без попыток и без ошибок
  console.log("⚠️ [HTTPS] Файл .env не найден. Запуск строго по HTTP (как и требовалось).");
}
// ---------------------------------------------------------

const bs = browserSync.create();

bs.init({
  proxy: `http://localhost:${portExpress}`, // Бэкенд всегда HTTP
  port: portBs,
  open: true,
  startPath: '/',
  notify: false,
  ghostMode: false,
  https: httpsOptions,
});

let isInitialBuildRunning = true;
let buildQueue = false;

async function runInitialBuild() {
  const startTime = Date.now();
  try {
    console.log("\n🚀 ЗАПУСК ПЕРВИЧНОЙ СБОРКИ...\n");

    await buildHtml();
    await buildStatic();
    await buildCss();
    await buildJs();

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    isInitialBuildRunning = false;
    const protocol = httpsOptions ? "https" : "http";

    console.log(`\n✅ СБОРКА ЗАВЕРШЕНА за ${duration} сек!`);
    console.log(`🌐 Сайт доступен: ${protocol}://localhost:${portBs}`);
  } catch (err) {
    console.error("💥 СБОЙ ПРИ СТАРТЕ:", err.message);
    if (process.env.DEBUG) console.error(err.stack);
    process.exit(1);
  }
}

async function handleFileChange(filePath) {
  if (isInitialBuildRunning) return;
  if (buildQueue) return; // защита от дублей

  buildQueue = true;
  const relativePath = path.relative(srcRoot, filePath);
  console.log(`⚡ Изменён: ${relativePath}`);

  const startTime = Date.now();
  let hasError = false;

  try {
    if (filePath.endsWith(".json") || filePath.endsWith(".ejs") || filePath.endsWith(".njk")) {
      console.log("   → Пересборка HTML");
      await buildHtml();
    } else if (filePath.endsWith(".styl") || filePath.endsWith(".css") || filePath.endsWith(".scss") || filePath.endsWith(".sass")) {
      console.log("   → Пересборка CSS");
      await buildCss();
    } else if ([".js", ".jsx", ".ts", ".tsx"].some((ext) => filePath.endsWith(ext))) {
      console.log("   → Пересборка JS");
      await buildJs();
    } else {
      // Копирование ассетов
      console.log("   → Копирование ассета");
      const destPath = path.join(distDir, relativePath);
      const destDir = path.dirname(destPath);
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
      }
      fs.copyFileSync(filePath, destPath);
    }
  } catch (err) {
    // Сюда попадают ошибки из buildHtml/buildCss/buildJs (throw err)
    console.error(`💥 Ошибка сборки: ${err.message}`);
    hasError = true;
  } finally {
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    const status = hasError ? " (с ошибкой)" : "";
    console.log(`⏱ Сборка завершена за ${duration} сек${status}`);

    bs.reload();
    buildQueue = false;
  }
}

// Защита от двойного запуска, если файл импортируют где-то ещё
if (import.meta.url.endsWith("config/dev.js")) {
  runInitialBuild();
}

const watcher = chokidar.watch(srcRoot, {
  ignored: /(node_modules|dist)\//,
  persistent: true,
  awaitWriteFinish: true,
  ignoreInitial: false,
  depth: 100,
});

watcher.on("add", handleFileChange);
watcher.on("change", handleFileChange);
