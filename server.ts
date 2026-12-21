import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  addToolHistoryEntry,
  clearUserHistory,
  deleteToolHistoryItem,
  deleteUserAccountData,
  getDashboardData,
  submitToolFeedback,
  updateUserPreferences,
  updateUserProfile,
} from './src/db/queries.ts';
import { TOOL_SLUGS, CATEGORY_SLUGS } from './src/config/toolSlugs.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Simple in-memory sliding window rate limiter for public feedback submissions
const feedbackHits = new Map<string, number[]>();
function isRateLimited(ip: string, limit = 10, windowMs = 60_000): boolean {
  const now = Date.now();
  const recent = (feedbackHits.get(ip) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length >= limit) {
    feedbackHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  feedbackHits.set(ip, recent);
  return false;
}

const profileSchema = z.object({
  fullName: z.string().trim().min(1, 'Name is required').max(80, 'Name is too long'),
});

const preferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  language: z.enum(['en', 'es', 'fr', 'de']),
});

const historySchema = z.object({
  toolSlug: z.string().trim().min(1).max(80),
  toolName: z.string().trim().min(1).max(120),
  status: z.enum(['completed', 'failed']),
});

const feedbackSchema = z.object({
  toolSlug: z.string().trim().min(1).max(80),
  rating: z.number().int().min(1).max(5),
  message: z.string().trim().min(3, 'Please share a brief note').max(1000),
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  // SEO: robots.txt
  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL.replace(/\/$/, '')
        : `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /dashboard',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n'),
    );
  });

  // SEO: sitemap.xml
  app.get('/sitemap.xml', (req, res) => {
    const baseUrl =
      process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL.replace(/\/$/, '')
        : `${req.protocol}://${req.get('host')}`;

    const staticPaths = [
      '/',
      '/tools',
      '/about',
      '/contact',
      '/faq',
      '/privacy',
      '/terms',
      ...CATEGORY_SLUGS.map((slug) => `/${slug}`),
      ...TOOL_SLUGS.map((slug) => `/tools/${slug}`),
    ];

    const urls = staticPaths
      .map(
        (p) =>
          `  <url>\n    <loc>${baseUrl}${p}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`,
      )
      .join('\n');

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
      );
  });

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Protected Dashboard & Account API
  app.get('/api/dashboard', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : '';
      const picture = typeof req.user!.picture === 'string' ? req.user!.picture : undefined;
      const data = await getDashboardData(uid, email, name, picture);
      res.json(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load dashboard';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/profile', requireAuth, async (req: AuthRequest, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid profile data' });
      return;
    }
    try {
      const profile = await updateUserProfile(
        req.user!.uid,
        req.user!.email ?? '',
        parsed.data.fullName,
      );
      res.json({ profile });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update profile';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/preferences', requireAuth, async (req: AuthRequest, res) => {
    const parsed = preferencesSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid preferences data' });
      return;
    }
    try {
      const preferences = await updateUserPreferences(
        req.user!.uid,
        req.user!.email ?? '',
        parsed.data,
      );
      res.json({ preferences });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update preferences';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/history', requireAuth, async (req: AuthRequest, res) => {
    const parsed = historySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid activity entry' });
      return;
    }
    try {
      const item = await addToolHistoryEntry(req.user!.uid, req.user!.email ?? '', parsed.data);
      res.status(201).json({ item });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to record activity';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/history/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid history ID' });
      return;
    }
    try {
      const deleted = await deleteToolHistoryItem(req.user!.uid, id);
      if (!deleted) {
        res.status(404).json({ error: 'History item not found' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete history item';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/history', requireAuth, async (req: AuthRequest, res) => {
    try {
      const count = await clearUserHistory(req.user!.uid);
      res.json({ clearedCount: count });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to clear history';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/account', requireAuth, async (req: AuthRequest, res) => {
    try {
      await deleteUserAccountData(req.user!.uid);
      res.json({ deleted: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete account data';
      res.status(500).json({ error: message });
    }
  });

  // Feedback / Contact endpoint (works for guests and authenticated users)
  app.post('/api/feedback', optionalAuth, async (req: AuthRequest, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many submissions. Please wait a minute and try again.' });
      return;
    }
    const parsed = feedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid feedback input' });
      return;
    }
    try {
      const created = await submitToolFeedback({
        uid: req.user?.uid,
        email: req.user?.email,
        toolSlug: parsed.data.toolSlug,
        rating: parsed.data.rating,
        message: parsed.data.message,
      });
      res.status(201).json({ feedback: created });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to submit feedback';
      res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ToolSpace server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ToolSpace server:', err);
  process.exit(1);
});
