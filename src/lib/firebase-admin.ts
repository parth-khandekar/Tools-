import fs from 'node:fs';
import path from 'node:path';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { BITIFY_PUBLIC_FIREBASE_CONFIG } from '../config/firebasePublicConfig.js';

function resolveProjectId(): string | undefined {
  const fromEnv =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.VITE_FIREBASE_PROJECT_ID?.trim();
  if (fromEnv) return fromEnv;

  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
        projectId?: unknown;
      };
      if (typeof raw.projectId === 'string' && raw.projectId.trim()) {
        return raw.projectId.trim();
      }
    }
  } catch {
    // Ignore missing or unreadable local config in serverless deployments
  }

  return BITIFY_PUBLIC_FIREBASE_CONFIG.projectId;
}

export const firebaseProjectId = resolveProjectId();

const adminApp = getApps().length
  ? getApp()
  : initializeApp(firebaseProjectId ? { projectId: firebaseProjectId } : {});

export const adminAuth = getAuth(adminApp);

