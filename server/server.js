// server/server.js
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '../');
const distDir = path.join(rootDir, 'dist');

console.log(`📂 Сервер раздает файлы из: ${distDir}`);

if (!fs.existsSync(distDir)) {
  console.warn(`⚠️ Папка dist не найдена по пути: ${distDir}`);
  console.warn('💡 Сначала запусти сборку (npm run dev) или дождись её завершения.');
}

// 1. Статика (картинки, шрифты, CSS, JS)
// Express отдаёт файлы только если они реально существуют по запрошенному пути
app.use(express.static(distDir));

// 2. API маршруты
app.get('/api/hello', (req, res) => {
  res.json({
    message: 'Привет! Это работает на Express!',
    timestamp: new Date().toISOString(),
    status: 'ok',
  });
});

app.post('/api/register', express.json(), (req, res) => {
  const user = {
    id: Date.now(),
    name: req.body.name || 'Гость',
    time: new Date(),
  };
  console.log('👤 Новый пользователь:', user);
  res.json(user);
});

// ВАЖНО: универсального роута здесь НЕТ.
// SPA-роутинг (fallback на index.html) делает BrowserSync.
// Это штатный режим работы связки Express + BrowserSync.

const PORT = parseInt(process.env.PORT, 10) || 8080;

app.listen(PORT, () => {
  console.log(`✅ Backend запущен: http://localhost:${PORT}`);
  console.log(`💡 Открой в браузере: http://localhost:8081 (BrowserSync)`);
  console.log(`📡 API доступен: http://localhost:${PORT}/api/hello`);
});
