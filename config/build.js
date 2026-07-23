// config/build.js
import { execSync } from "child_process";

const isProduction = process.env.NODE_ENV === "production";
console.log(`🚀 Запуск сборки: ${isProduction ? "PRODUCTION" : "DEVELOPMENT"}`);

try {
  execSync("npm run clean", { stdio: "inherit" });
  execSync("npm run build:html", { stdio: "inherit" });
  execSync("npm run build:static", { stdio: "inherit" });
  execSync("npm run build:css", { stdio: "inherit" });
  execSync("npm run build:js", { stdio: "inherit" });

  console.log("✅ Сборка завершена!");
} catch (err) {
  console.error("💥 Ошибка при сборке:", err.message);
  process.exit(1);
}
