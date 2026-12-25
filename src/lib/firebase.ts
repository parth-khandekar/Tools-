import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
} from 'firebase/auth';
import { BITIFY_PUBLIC_FIREBASE_CONFIG } from '../config/firebasePublicConfig.ts';

type AppletFirebaseConfig = FirebaseOptions & {
  projectId?: string;
  apiKey?: string;
  appId?: string;
};

const bundledConfigs = import.meta.glob<{ default?: AppletFirebaseConfig } & AppletFirebaseConfig>(
  '/firebase-applet-config.json',
  { eager: true },
);
const bundledModule = bundledConfigs['/firebase-applet-config.json'];
const bundledConfig: AppletFirebaseConfig | undefined =
  bundledModule?.default ?? bundledModule;

const firebaseConfig: FirebaseOptions = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    bundledConfig?.apiKey ||
    BITIFY_PUBLIC_FIREBASE_CONFIG.apiKey,
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    bundledConfig?.authDomain ||
    BITIFY_PUBLIC_FIREBASE_CONFIG.authDomain,
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID ||
    bundledConfig?.projectId ||
    BITIFY_PUBLIC_FIREBASE_CONFIG.projectId,
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    bundledConfig?.storageBucket ||
    BITIFY_PUBLIC_FIREBASE_CONFIG.storageBucket,
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    bundledConfig?.messagingSenderId ||
    BITIFY_PUBLIC_FIREBASE_CONFIG.messagingSenderId,
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    bundledConfig?.appId ||
    BITIFY_PUBLIC_FIREBASE_CONFIG.appId,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.projectId !== 'remixed-project-id' &&
    firebaseConfig.appId,
);

const app = isFirebaseConfigured
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const auth: Auth | null = app ? getAuth(app) : null;
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

// Held exclusively in JS/React memory (never persisted to localStorage or sessionStorage)
let inMemorySessionToken: string | null = null;

export function setSessionToken(token: string | null) {
  inMemorySessionToken = token;
}

export function getSessionToken(): string | null {
  return inMemorySessionToken;
}

export const signInWithGoogle = async () => {
  if (!auth) {
    throw new Error('Google sign-in is not configured for this deployment.');
  }
  try {
    return await signInWithPopup(auth, googleAuthProvider);
  } catch (err) {
    const code = (err as { code?: string } | null)?.code;
    const isTopLevelWindow = typeof window !== 'undefined' && window.self === window.top;
    if (code === 'auth/popup-blocked' && isTopLevelWindow) {
      await signInWithRedirect(auth, googleAuthProvider);
      return null;
    }
    throw err;
  }
};

export const consumeGoogleRedirectResult = () => {
  if (!auth) return Promise.resolve(null);
  return getRedirectResult(auth);
};

export const logOut = () => {
  inMemorySessionToken = null;
  if (!auth) {
    return Promise.resolve();
  }
  return signOut(auth);
};

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  let token: string | null = inMemorySessionToken;

  if (auth) {
    await auth.authStateReady();
    if (auth.currentUser) {
      token = await auth.currentUser.getIdToken();
    }
  }

  if (!token) {
    throw new Error('Authentication required. Please sign in.');
  }

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
