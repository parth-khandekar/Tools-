import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  authFetch,
  consumeGoogleRedirectResult,
  getSessionToken,
  isFirebaseConfigured,
  logOut,
  setSessionToken,
  signInWithGoogle,
} from '../lib/firebase.ts';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  provider: 'password' | 'google';
}

export type AuthModalMode = 'signin' | 'signup';

interface AuthApiResponse {
  token?: string;
  user?: {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
  };
  error?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  authError: string | null;
  authModalOpen: boolean;
  authModalMode: AuthModalMode;
  canUseGoogleAuth: boolean;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  clearAuthError: () => void;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signUpWithEmail: (fullName: string, email: string, password: string) => Promise<boolean>;
  signInWithGoogleProvider: () => Promise<boolean>;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  recordToolActivity: (toolSlug: string, toolName: string, status: 'completed' | 'failed') => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function postAuthRequest(
  endpoint: '/api/auth/login' | '/api/auth/signup',
  payload: Record<string, string>,
): Promise<AuthApiResponse> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Account sign-in requires the live server backend or Firebase configuration. You can still use all tools directly in your browser.',
    );
  }

  const data = (await res.json().catch(() => ({}))) as AuthApiResponse;
  if (!res.ok) {
    throw new Error(data.error ?? 'Authentication request failed. Please try again.');
  }
  return data;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('signin');

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    void consumeGoogleRedirectResult().catch((err) => {
      const msg = err instanceof Error ? err.message : 'Unable to complete Google sign-in.';
      setAuthError(msg);
    });
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (nextUser) {
        setSessionToken(null);
        setUser({
          uid: nextUser.uid,
          email: nextUser.email,
          displayName: nextUser.displayName,
          photoURL: nextUser.photoURL,
          provider: 'google',
        });
      } else if (!getSessionToken()) {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const openAuthModal = (mode: AuthModalMode = 'signin') => {
    setAuthError(null);
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthError(null);
  };

  const clearAuthError = () => setAuthError(null);

  const signInWithEmail = async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    try {
      const data = await postAuthRequest('/api/auth/login', { email, password });
      if (!data.token || !data.user) {
        throw new Error('Unexpected response from authentication server.');
      }
      setSessionToken(data.token);
      setUser({
        uid: data.user.uid,
        email: data.user.email,
        displayName: data.user.displayName,
        photoURL: data.user.photoURL,
        provider: 'password',
      });
      setAuthModalOpen(false);
      return true;
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in right now.');
      return false;
    }
  };

  const signUpWithEmail = async (
    fullName: string,
    email: string,
    password: string,
  ): Promise<boolean> => {
    setAuthError(null);
    try {
      const data = await postAuthRequest('/api/auth/signup', { fullName, email, password });
      if (!data.token || !data.user) {
        throw new Error('Unexpected response from authentication server.');
      }
      setSessionToken(data.token);
      setUser({
        uid: data.user.uid,
        email: data.user.email,
        displayName: data.user.displayName,
        photoURL: data.user.photoURL,
        provider: 'password',
      });
      setAuthModalOpen(false);
      return true;
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to create account right now.');
      return false;
    }
  };

  const signInWithGoogleProvider = async (): Promise<boolean> => {
    setAuthError(null);
    try {
      const res = await signInWithGoogle();
      if (res) {
        setAuthModalOpen(false);
        return true;
      }
      return false;
    } catch (err) {
      const code = (err as { code?: string } | null)?.code;
      const rawMessage =
        err instanceof Error ? err.message : 'Unable to sign in right now. Please try again.';
      if (code === 'auth/popup-closed-by-user' || rawMessage.includes('popup-closed-by-user')) {
        return false;
      }
      if (code === 'auth/popup-blocked' || rawMessage.includes('popup-blocked')) {
        setAuthError(
          'Your browser blocked the Google sign-in popup. Allow popups for this site in your address bar and try again, or sign in with email below.',
        );
      } else if (code === 'auth/unauthorized-domain' || rawMessage.includes('unauthorized-domain')) {
        setAuthError(
          'This domain is not yet authorized in Firebase Authentication settings. Please add it to Authorized Domains or use email sign-in below.',
        );
      } else {
        setAuthError(rawMessage);
      }
      return false;
    }
  };

  const signIn = async () => {
    openAuthModal('signin');
  };

  const signOutUser = async () => {
    setAuthError(null);
    setSessionToken(null);
    setUser(null);
    await logOut();
  };

  const recordToolActivity = (
    toolSlug: string,
    toolName: string,
    status: 'completed' | 'failed',
  ) => {
    if (!auth?.currentUser && !getSessionToken()) return;
    void authFetch('/api/history', {
      method: 'POST',
      body: JSON.stringify({ toolSlug, toolName, status }),
    }).catch(() => {
      // Activity metadata logging is best-effort and never interrupts the local tool workflow
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        authModalOpen,
        authModalMode,
        canUseGoogleAuth: isFirebaseConfigured,
        openAuthModal,
        closeAuthModal,
        clearAuthError,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogleProvider,
        signIn,
        signOutUser,
        recordToolActivity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
