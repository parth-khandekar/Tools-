import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { createApp, createRateLimiter } from './src/server/createApp.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const isPageRateLimited = createRateLimiter(120, 60_000);

async function startServer() {
  const app = createApp();

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { extensions: ['html'] }));
    app.get('/{*path}', (req, res) => {
      if (isPageRateLimited(req.ip || 'unknown')) {
        res.status(429).send('Too many requests');
        return;
      }
      res.status(404).sendFile(path.join(distDir, '404.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FileRize server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FileRize server:', err);
  process.exit(1);
});
