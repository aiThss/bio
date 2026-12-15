import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureDataInitialized, ROOT_DIR } from './store.mjs';
import { publicRouter } from './routes/public.mjs';
import { hubRouter } from './routes/hub.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const ADMIN_HUB_URL = (process.env.ADMIN_HUB_URL || 'https://admin.aiths.cloud/bio').trim();

export function createApp() {
  ensureDataInitialized();

  const app = express();
  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json({ limit: '5mb' }));

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Legacy /admin route permanently delegates to hardened 2FA admin.aiths.cloud
  app.get(['/admin', '/admin/*splat'], (_req, res) => {
    res.redirect(302, ADMIN_HUB_URL);
  });

  // API Routes
  app.use('/api', publicRouter);
  app.use('/api/hub', hubRouter);
  app.all('/api/*splat', (_req, res) => {
    res.status(404).json({ error: 'API endpoint không tồn tại.' });
  });

  // Serve built Vite SPA assets in production
  if (fs.existsSync(DIST_DIR)) {
    app.use(
      express.static(DIST_DIR, {
        index: false,
        maxAge: '7d',
        setHeaders(res, filePath) {
          if (filePath.endsWith('sw.js') || filePath.endsWith('manifest.json') || filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      }),
    );

    app.use((_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    app.use((_req, res) => {
      res.status(200).type('text/plain').send('Bio API server is running. Run `npm run build` or `npm run dev:client` for the UI.');
    });
  }

  return app;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  const PORT = Number(process.env.PORT || 3000);
  const app = createApp();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[bio] Server listening on http://0.0.0.0:${PORT}`);
    console.log(`[bio] Admin delegated to ${ADMIN_HUB_URL}`);
  });
}
