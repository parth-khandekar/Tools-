import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from '../src/server/createApp.js';

const app = createApp();

export default function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const rawUrl = req.url || '/';
    const parsed = new URL(rawUrl, 'http://localhost');
    const rewrittenPath = parsed.searchParams.get('__path');

    if (rewrittenPath) {
      parsed.searchParams.delete('__path');
      const queryString = parsed.searchParams.toString();
      const normalizedPath = rewrittenPath.startsWith('/') ? rewrittenPath : `/${rewrittenPath}`;
      req.url = queryString ? `${normalizedPath}?${queryString}` : normalizedPath;
    }

    return app(req, res);
  } catch (error) {
    console.error('Vercel API handler error:', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(
        JSON.stringify({
          error: 'Server error while processing your request. Check Vercel server logs.',
        }),
      );
    }
  }
}
