import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { hashPassword, signSessionToken, verifyPassword } from './src/lib/passwordAuth.ts';
import {
  addToolHistoryEntry,
  clearUserHistory,
  createPasswordUser,
  deleteToolHistoryItem,
  deleteUserAccountData,
  findUserByEmail,
  getDashboardData,
  submitToolFeedback,
  updateUserPreferences,
  updateUserProfile,
} from './src/db/queries.ts';
import { TOOL_SLUGS, CATEGORY_SLUGS } from './src/config/toolSlugs.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Bounded in-memory sliding window rate limiter
function createRateLimiter(limit: number, windowMs: number, maxTrackedIps = 5000) {
  const hits = new Map<string, number[]>();

  return (ip: string): boolean => {
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((ts) => now - ts < windowMs);

    if (recent.length >= limit) {
      hits.set(ip, recent);
      return true;
    }

    if (!hits.has(ip) && hits.size >= maxTrackedIps) {
      const oldestKey = hits.keys().next().value;
      if (oldestKey !== undefined) {
        hits.delete(oldestKey);
      }
    }

    recent.push(now);
    hits.set(ip, recent);
    return false;
  };
}

const isFeedbackRateLimited = createRateLimiter(10, 60_000);
const isAuthRateLimited = createRateLimiter(20, 60_000);
const isPageRateLimited = createRateLimiter(120, 60_000);

function getSafeBaseUrl(req: express.Request): string {
  const configured = process.env.APP_URL;
  if (configured && configured !== 'MY_APP_URL') {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return configured.replace(/\/$/, '');
      }
    } catch {
      // Fall through to validated host header
    }
  }
  const rawHost = req.get('host') ?? 'localhost:3000';
  const safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost) ? rawHost : 'localhost:3000';
  const protocol = req.protocol === 'https' ? 'https' : 'http';
  return `${protocol}://${safeHost}`;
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

const signupSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(80, 'Name is too long'),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address').max(254),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long'),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address').max(254),
  password: z.string().min(1, 'Password is required').max(128),
});

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  // SEO: robots.txt
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getSafeBaseUrl(req);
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
    const baseUrl = getSafeBaseUrl(req);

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

  // Email & Password Account Auth
  app.post('/api/auth/signup', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isAuthRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a minute and try again.' });
      return;
    }

    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid sign-up details' });
      return;
    }

    try {
      const existing = await findUserByEmail(parsed.data.email);
      if (existing) {
        res.status(409).json({
          error: 'An account with this email already exists. Please sign in instead.',
        });
        return;
      }

      const passwordHash = await hashPassword(parsed.data.password);
      const uid = `local_${crypto.randomUUID()}`;
      const created = await createPasswordUser({
        uid,
        email: parsed.data.email,
        fullName: parsed.data.fullName,
        passwordHash,
      });

      const token = signSessionToken({
        uid: created.uid,
        email: created.email,
        name: created.fullName,
      });

      res.status(201).json({
        token,
        user: {
          uid: created.uid,
          email: created.email,
          displayName: created.fullName,
          photoURL: created.avatarUrl,
        },
      });
    } catch (error) {
      console.error('Sign-up failed:', error);
      res.status(500).json({ error: 'Unable to create account right now. Please try again.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isAuthRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a minute and try again.' });
      return;
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid sign-in details' });
      return;
    }

    try {
      const userRow = await findUserByEmail(parsed.data.email);
      if (!userRow || !userRow.passwordHash) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const valid = await verifyPassword(parsed.data.password, userRow.passwordHash);
      if (!valid) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const token = signSessionToken({
        uid: userRow.uid,
        email: userRow.email,
        name: userRow.fullName,
      });

      res.json({
        token,
        user: {
          uid: userRow.uid,
          email: userRow.email,
          displayName: userRow.fullName,
          photoURL: userRow.avatarUrl,
        },
      });
    } catch (error) {
      console.error('Sign-in failed:', error);
      res.status(500).json({ error: 'Unable to sign in right now. Please try again.' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    res.json({
      user: {
        uid: req.user!.uid,
        email: req.user!.email ?? null,
        displayName: req.user!.name ?? null,
        photoURL: req.user!.picture ?? null,
      },
    });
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
    if (isFeedbackRateLimited(clientIp)) {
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
      console.error('Feedback submission failed:', error);
      res.status(500).json({ error: 'Failed to submit feedback' });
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
    app.get('/{*path}', (req, res) => {
      if (isPageRateLimited(req.ip || 'unknown')) {
        res.status(429).send('Too many requests');
        return;
      }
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
