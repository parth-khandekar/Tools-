import fs from 'node:fs';
import path from 'node:path';
import {
  buildIndexNowPayload,
  DEFAULT_INDEXNOW_HOST,
  extractSitemapUrls,
  isValidIndexNowKey,
  notifyIndexNowUrls,
  verifyKeyFileLive,
  type IndexNowEventType,
} from '../src/lib/indexnow.js';

function resolveIndexNowKey(publicDir: string): string {
  const fromEnv = process.env.INDEXNOW_KEY?.trim();
  if (fromEnv && isValidIndexNowKey(fromEnv)) {
    return fromEnv;
  }

  const entries = fs.readdirSync(publicDir);
  for (const name of entries) {
    if (!name.endsWith('.txt') || name === 'robots.txt') continue;
    const stem = name.slice(0, -4);
    const content = fs.readFileSync(path.join(publicDir, name), 'utf8').trim();
    if (isValidIndexNowKey(stem) && content === stem) {
      return stem;
    }
  }

  throw new Error('No valid IndexNow key file (<key>.txt) found in public/.');
}

function parseEventArg(args: string[]): IndexNowEventType {
  const flag = args.find((arg) => arg.startsWith('--event='));
  const value = flag?.split('=')[1];
  if (value === 'created' || value === 'updated' || value === 'deleted') {
    return value;
  }
  return 'updated';
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const skipLiveCheck = args.includes('--skip-live-check');
  const eventType = parseEventArg(args);
  const explicitUrls = args.filter((arg) => !arg.startsWith('--'));

  const publicDir = path.resolve(process.cwd(), 'public');
  const key = resolveIndexNowKey(publicDir);
  const host = (process.env.INDEXNOW_HOST || DEFAULT_INDEXNOW_HOST).trim();
  const keyLocation = process.env.INDEXNOW_KEY_LOCATION?.trim() || `https://${host}/${key}.txt`;

  let urlList = explicitUrls;
  if (urlList.length === 0) {
    const sitemapPath = path.join(publicDir, 'sitemap.xml');
    const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
    urlList = extractSitemapUrls(sitemapXml, host);
  }

  const payload = buildIndexNowPayload({
    host,
    key,
    keyLocation,
    urlList,
  });

  if (dryRun) {
    console.log(JSON.stringify({ eventType, ...payload }, null, 2));
    return;
  }

  if (!skipLiveCheck) {
    const check = await verifyKeyFileLive(payload.keyLocation, payload.key);
    if (!check.verified) {
      console.error(check.detail);
      process.exitCode = 1;
      return;
    }
  }

  const result = await notifyIndexNowUrls({
    urls: payload.urlList,
    eventType,
    host: payload.host,
    key: payload.key,
    keyLocation: payload.keyLocation,
    dedupeWindowMs: 0,
  });
  console.log(`${result.message} (HTTP ${result.status})`);
  if (!result.ok) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
