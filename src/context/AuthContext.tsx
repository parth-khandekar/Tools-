import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase.ts';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  authError: string | null;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  recordToolActivity: (toolSlug: string, toolName: string, status: 'completed' | 'failed') => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign in right now. Please try again.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError(message);
      }
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await logOut();
  };

  const recordToolActivity = (
    toolSlug: string,
    toolName: string,
    status: 'completed' | 'failed',
  ) => {
    if (!auth?.currentUser) return;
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
