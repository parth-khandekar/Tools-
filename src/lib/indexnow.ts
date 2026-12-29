export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
export const DEFAULT_INDEXNOW_HOST = 'www.filerize.online';

const KEY_PATTERN = /^[a-zA-Z0-9-]{8,128}$/;
const MAX_URLS_PER_BATCH = 10_000;
const DEFAULT_DEDUPE_WINDOW_MS = 5 * 60_000;
const recentSubmissions = new Map<string, number>();

export type IndexNowEventType = 'created' | 'updated' | 'deleted';

export interface IndexNowPayload {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
}

export interface IndexNowSubmitResult {
  ok: boolean;
  status: number;
  endpoint: string;
  submittedCount: number;
  skippedDuplicateCount?: number;
  eventType?: IndexNowEventType;
  message: string;
}

export function isValidIndexNowKey(key: string): boolean {
  return KEY_PATTERN.test(key.trim());
}

export function extractSitemapUrls(sitemapXml: string, expectedHost?: string): string[] {
  const matches = sitemapXml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi);
  const seen = new Set<string>();
  const urls: string[] = [];

  for (const match of matches) {
    const raw = match[1]?.trim();
    if (!raw) continue;
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
      if (expectedHost && parsed.hostname !== expectedHost) continue;
      const normalized = parsed.toString();
      if (!seen.has(normalized)) {
        seen.add(normalized);
        urls.push(normalized);
      }
    } catch {
      // Skip malformed URLs
    }
  }

  return urls;
}

export function buildIndexNowPayload(input: {
  host: string;
  key: string;
  keyLocation?: string;
  urlList: string[];
}): IndexNowPayload {
  const host = input.host.trim();
  const key = input.key.trim();

  if (!host) {
    throw new Error('IndexNow host is required.');
  }
  if (!isValidIndexNowKey(key)) {
    throw new Error(
      'Invalid IndexNow key. Must be 8-128 characters using letters, numbers, or hyphens.',
    );
  }

  const keyLocation = input.keyLocation?.trim() || `https://${host}/${key}.txt`;
  const keyUrl = new URL(keyLocation);
  if (keyUrl.hostname !== host) {
    throw new Error(`keyLocation host (${keyUrl.hostname}) must match host (${host}).`);
  }

  const filteredUrls: string[] = [];
  const seen = new Set<string>();
  for (const raw of input.urlList) {
    const parsed = new URL(raw.trim());
    if (parsed.hostname !== host) {
      throw new Error(`URL host (${parsed.hostname}) must match IndexNow host (${host}).`);
    }
    const normalized = parsed.toString();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      filteredUrls.push(normalized);
    }
  }

  if (filteredUrls.length === 0) {
    throw new Error('At least one valid URL is required for IndexNow submission.');
  }
  if (filteredUrls.length > MAX_URLS_PER_BATCH) {
    throw new Error('IndexNow accepts at most 10,000 URLs per request.');
  }

  return {
    host,
    key,
    keyLocation,
    urlList: filteredUrls,
  };
}

export async function verifyKeyFileLive(
  keyLocation: string,
  expectedKey: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ verified: boolean; status: number; detail: string }> {
  const response = await fetchImpl(keyLocation, {
    headers: { Accept: 'text/plain' },
  });
  const body = (await response.text()).trim();
  if (!response.ok) {
    return {
      verified: false,
      status: response.status,
      detail: `Key file at ${keyLocation} returned HTTP ${response.status}. Deploy the public key file first.`,
    };
  }
  if (body !== expectedKey.trim()) {
    return {
      verified: false,
      status: response.status,
      detail: `Key file at ${keyLocation} does not match expected IndexNow key yet (found HTML or old content). Push and deploy your latest build first.`,
    };
  }
  return {
    verified: true,
    status: response.status,
    detail: `Verified key file at ${keyLocation}.`,
  };
}

export async function submitIndexNow(
  payload: IndexNowPayload,
  fetchImpl: typeof fetch = fetch,
  endpoint = INDEXNOW_ENDPOINT,
): Promise<IndexNowSubmitResult> {
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  if (response.status === 200 || response.status === 202) {
    return {
      ok: true,
      status: response.status,
      endpoint,
      submittedCount: payload.urlList.length,
      message:
        response.status === 200
          ? `Submitted ${payload.urlList.length} URLs to IndexNow (accepted immediately).`
          : `Submitted ${payload.urlList.length} URLs to IndexNow (accepted; key verification pending).`,
    };
  }

  const responseText = (await response.text()).trim();
  return {
    ok: false,
    status: response.status,
    endpoint,
    submittedCount: payload.urlList.length,
    message: responseText || `IndexNow returned HTTP ${response.status}.`,
  };
}

export function clearIndexNowDedupeCache(): void {
  recentSubmissions.clear();
}

export async function notifyIndexNowUrls(options: {
  urls: string[];
  eventType?: IndexNowEventType;
  host?: string;
  key?: string;
  keyLocation?: string;
  dedupeWindowMs?: number;
  now?: number;
  fetchImpl?: typeof fetch;
  endpoint?: string;
}): Promise<IndexNowSubmitResult> {
  const host = (options.host || process.env.INDEXNOW_HOST || DEFAULT_INDEXNOW_HOST).trim();
  const key = (options.key || process.env.INDEXNOW_KEY || '').trim();
  if (!key) {
    throw new Error('INDEXNOW_KEY is not configured in server environment variables.');
  }

  const keyLocation =
    options.keyLocation?.trim() ||
    process.env.INDEXNOW_KEY_LOCATION?.trim() ||
    `https://${host}/${key}.txt`;

  const eventType = options.eventType ?? 'updated';
  const dedupeWindowMs = options.dedupeWindowMs ?? DEFAULT_DEDUPE_WINDOW_MS;
  const now = options.now ?? Date.now();
  const endpoint = options.endpoint ?? INDEXNOW_ENDPOINT;

  // Validate and normalize URLs against preferred canonical host before deduplication
  const validated = buildIndexNowPayload({
    host,
    key,
    keyLocation,
    urlList: options.urls,
  });

  const urlsToSubmit: string[] = [];
  let skippedDuplicateCount = 0;

  for (const url of validated.urlList) {
    const cacheKey = `${eventType}:${url}`;
    const lastSent = recentSubmissions.get(cacheKey);
    if (dedupeWindowMs > 0 && lastSent !== undefined && now - lastSent < dedupeWindowMs) {
      skippedDuplicateCount++;
      continue;
    }
    urlsToSubmit.push(url);
  }

  if (urlsToSubmit.length === 0) {
    return {
      ok: true,
      status: 200,
      endpoint,
      submittedCount: 0,
      skippedDuplicateCount,
      eventType,
      message: `Skipped ${skippedDuplicateCount} duplicate IndexNow ${eventType} submission(s) within cooldown window.`,
    };
  }

  // Prune expired cache entries to keep memory bounded
  if (recentSubmissions.size > 5000) {
    for (const [k, ts] of recentSubmissions) {
      if (now - ts >= dedupeWindowMs) {
        recentSubmissions.delete(k);
      }
    }
  }

  const result = await submitIndexNow(
    {
      host,
      key,
      keyLocation,
      urlList: urlsToSubmit,
    },
    options.fetchImpl,
    endpoint,
  );

  if (result.ok) {
    for (const url of urlsToSubmit) {
      recentSubmissions.set(`${eventType}:${url}`, now);
    }
  } else {
    console.error(`[IndexNow] ${eventType} submission failed (HTTP ${result.status}): ${result.message}`);
  }

  return {
    ...result,
    skippedDuplicateCount,
    eventType,
  };
}
