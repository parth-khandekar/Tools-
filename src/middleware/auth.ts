import type { Request, Response, NextFunction } from 'express';
import { adminAuth, firebaseProjectId } from '../lib/firebase-admin.js';
import { verifySessionToken } from '../lib/passwordAuth.js';
import { findUserByUid } from '../db/queries.js';

export interface AuthenticatedUser {
  uid: string;
  email?: string;
  name?: string;
  picture?: string;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}

async function resolveBearerUser(token: string): Promise<AuthenticatedUser | null> {
  const session = verifySessionToken(token);
  if (session) {
    const dbUser = await findUserByUid(session.uid);
    if (!dbUser) {
      return null;
    }
    return {
      uid: dbUser.uid,
      email: dbUser.email,
      name: dbUser.fullName || session.name,
      picture: dbUser.avatarUrl ?? undefined,
    };
  }

  if (!firebaseProjectId) {
    return null;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: decoded.email,
      name: typeof decoded.name === 'string' ? decoded.name : undefined,
      picture: typeof decoded.picture === 'string' ? decoded.picture : undefined,
    };
  } catch {
    return null;
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty token' });
    return;
  }

  const user = await resolveBearerUser(token);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
    return;
  }

  req.user = user;
  next();
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      const user = await resolveBearerUser(token);
      if (user) {
        req.user = user;
      }
    }
  }
  next();
};
