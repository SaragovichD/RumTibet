// config/build-js.js
import fs from "fs";
import path, { join } from "path";
import { fileURLToPath } from "url";
import esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDir = path.resolve(__dirname, "../src/client");
const distDir = path.resolve(__dirname, "../dist/scripts");

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

const isProduction = process.env.NODE_ENV === "production";

const apps = [
  // для legacy JS
  {
    name: "legacy-app",
    entry: path.join(clientDir, "js", "app.js"),
    out: path.join(distDir, "legacy-app.js"),
  },
  // для React
  {
    name: "react-app",
    entry: path.join(clientDir, "react", "index.jsx"),
    out: path.join(distDir, "react-app.js"),
  },
  // для TS
  // {
  //   name: "ts-app",
  //   entry: path.join(clientDir, "ts", "index.ts"),
  //   out: path.join(distDir, "ts-app.js"),
  // }
];

async function buildApp({ name, entry, out }) {
  if (!fs.existsSync(entry)) {
    console.warn(`⚠️ Пропускаем "${name}": файл входа не найден → ${path.basename(entry)}`);
    return;
  }

  console.log(`⚡ Сборка [${name}]: ${path.basename(entry)} → ${path.basename(out)}`);

  await esbuild.build({
    entryPoints: [entry],
    outfile: out,
    bundle: true,
    minify: isProduction,
    sourcemap: !isProduction,
    define: {
      "process.env.NODE_ENV": JSON.stringify(isProduction ? "production" : "development"),
    },
    loader: {
      ".ts": "ts",
      ".tsx": "tsx",
      ".js": "js",
      ".jsx": "jsx",
    },
  });
}

export async function build() {
  let successCount = 0;
  let failCount = 0;

  for (const app of apps) {
    try {
      await buildApp(app);
      successCount++;
    } catch (err) {
      console.error(`❌ Ошибка в сборке "${app.name}":`, err.message);
      failCount++;
      // Не делаем process.exit(1) — это важно для dev
    }
  }

  if (successCount === 0 && failCount === 0) {
    console.warn("⚠️ Не найдено ни одного приложения для сборки (проверьте пути).");
  } else if (successCount > 0) {
    console.log(`✅ Успешно собрано приложений: ${successCount}${failCount ? `, ошибок: ${failCount}` : ""}`);
  } else {
    // Если ВСЕ бандлы упали — всё равно не убиваем процесс, но пробрасываем ошибку наверх
    const msg = `Все сборки приложений завершились с ошибками (${failCount} шт.)`;
    console.error(msg);
    throw new Error(msg); // ← это важно: handleFileChange должен получить ошибку
  }
}

if (process.argv.includes("--run-build")) {
  build()
    .then(() => console.log("🎉 JS собран полностью.")) // поменяй текст под каждый файл
    .catch((err) => {
      console.error("💥 Ошибка JS:", err.message);
      process.exit(1);
    });
}
