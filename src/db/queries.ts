import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from './index.js';
import { feedback, toolHistory, userPreferences, users } from './schema.js';

export async function getOrCreateUser(params: {
  uid: string;
  email: string;
  fullName?: string;
  avatarUrl?: string | null;
}) {
  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, params.uid))
      .limit(1);

    if (existing.length > 0) {
      const updated = await db
        .update(users)
        .set({
          email: params.email || existing[0].email,
          updatedAt: new Date(),
        })
        .where(eq(users.uid, params.uid))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(users)
      .values({
        uid: params.uid,
        email: params.email,
        fullName: params.fullName ?? '',
        avatarUrl: params.avatarUrl ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: params.email,
          updatedAt: new Date(),
        },
      })
      .returning();

    const userRow = inserted[0];
    await db
      .insert(userPreferences)
      .values({
        userId: userRow.id,
        theme: 'light',
        language: 'en',
      })
      .onConflictDoNothing();

    return userRow;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Failed to load user account. Please try again later.', { cause: error });
  }
}

export async function findUserByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  const rows = await db
    .select()
    .from(users)
    .where(sql`lower(${users.email}) = ${normalized}`)
    .limit(1);
  return rows[0] ?? null;
}

export async function findUserByUid(uid: string) {
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.uid, uid))
    .limit(1);
  return rows[0] ?? null;
}

export async function createPasswordUser(params: {
  uid: string;
  email: string;
  fullName: string;
  passwordHash: string;
}) {
  try {
    const inserted = await db
      .insert(users)
      .values({
        uid: params.uid,
        email: params.email.trim().toLowerCase(),
        fullName: params.fullName.trim(),
        passwordHash: params.passwordHash,
      })
      .returning();

    const userRow = inserted[0];
    await db
      .insert(userPreferences)
      .values({
        userId: userRow.id,
        theme: 'light',
        language: 'en',
      })
      .onConflictDoNothing();

    return userRow;
  } catch (error) {
    console.error('Database password user insert failed:', error);
    throw new Error('Failed to create account. Please try again later.', { cause: error });
  }
}

export async function getDashboardData(uid: string, email: string, name?: string, picture?: string) {
  try {
    const userRow = await getOrCreateUser({
      uid,
      email,
      fullName: name ?? '',
      avatarUrl: picture ?? null,
    });

    const prefsRows = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userRow.id))
      .limit(1);

    let preferences = prefsRows[0];
    if (!preferences) {
      const createdPrefs = await db
        .insert(userPreferences)
        .values({
          userId: userRow.id,
          theme: 'light',
          language: 'en',
        })
        .onConflictDoNothing()
        .returning();
      preferences = createdPrefs[0] ?? {
        id: 0,
        userId: userRow.id,
        theme: 'light',
        language: 'en',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    const historyRows = await db
      .select({
        id: toolHistory.id,
        toolSlug: toolHistory.toolSlug,
        toolName: toolHistory.toolName,
        status: toolHistory.status,
        createdAt: toolHistory.createdAt,
      })
      .from(toolHistory)
      .where(eq(toolHistory.userId, userRow.id))
      .orderBy(desc(toolHistory.createdAt))
      .limit(50);

    return {
      profile: {
        email: userRow.email,
        fullName: userRow.fullName,
        avatarUrl: userRow.avatarUrl,
        createdAt: userRow.createdAt,
      },
      preferences: {
        theme: preferences.theme,
        language: preferences.language,
      },
      history: historyRows,
    };
  } catch (error) {
    console.error('Database dashboard query failed:', error);
    throw new Error('Failed to fetch dashboard data. Please try again later.', { cause: error });
  }
}

export async function updateUserProfile(uid: string, email: string, fullName: string) {
  try {
    const userRow = await getOrCreateUser({ uid, email });
    const updated = await db
      .update(users)
      .set({
        fullName,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userRow.id))
      .returning();

    return {
      email: updated[0].email,
      fullName: updated[0].fullName,
      avatarUrl: updated[0].avatarUrl,
      createdAt: updated[0].createdAt,
    };
  } catch (error) {
    console.error('Database profile update failed:', error);
    throw new Error('Failed to update profile. Please try again later.', { cause: error });
  }
}

export async function updateUserPreferences(
  uid: string,
  email: string,
  prefs: { theme: string; language: string },
) {
  try {
    const userRow = await getOrCreateUser({ uid, email });
    const updated = await db
      .insert(userPreferences)
      .values({
        userId: userRow.id,
        theme: prefs.theme,
        language: prefs.language,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: userPreferences.userId,
        set: {
          theme: prefs.theme,
          language: prefs.language,
          updatedAt: new Date(),
        },
      })
      .returning();

    return {
      theme: updated[0].theme,
      language: updated[0].language,
    };
  } catch (error) {
    console.error('Database preferences update failed:', error);
    throw new Error('Failed to update preferences. Please try again later.', { cause: error });
  }
}

export async function addToolHistoryEntry(
  uid: string,
  email: string,
  entry: { toolSlug: string; toolName: string; status: 'completed' | 'failed' },
) {
  try {
    const userRow = await getOrCreateUser({ uid, email });
    const inserted = await db
      .insert(toolHistory)
      .values({
        userId: userRow.id,
        toolSlug: entry.toolSlug,
        toolName: entry.toolName,
        status: entry.status,
      })
      .returning({
        id: toolHistory.id,
        toolSlug: toolHistory.toolSlug,
        toolName: toolHistory.toolName,
        status: toolHistory.status,
        createdAt: toolHistory.createdAt,
      });

    return inserted[0];
  } catch (error) {
    console.error('Database history insert failed:', error);
    throw new Error('Failed to save tool activity. Please try again later.', { cause: error });
  }
}

export async function deleteToolHistoryItem(uid: string, historyId: number) {
  try {
    const userRows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (userRows.length === 0) return false;
    const deleted = await db
      .delete(toolHistory)
      .where(and(eq(toolHistory.id, historyId), eq(toolHistory.userId, userRows[0].id)))
      .returning({ id: toolHistory.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database history item delete failed:', error);
    throw new Error('Failed to delete history entry.', { cause: error });
  }
}

export async function clearUserHistory(uid: string) {
  try {
    const userRows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (userRows.length === 0) return 0;
    const deleted = await db
      .delete(toolHistory)
      .where(eq(toolHistory.userId, userRows[0].id))
      .returning({ id: toolHistory.id });
    return deleted.length;
  } catch (error) {
    console.error('Database history clear failed:', error);
    throw new Error('Failed to clear tool history.', { cause: error });
  }
}

export async function deleteUserAccountData(uid: string) {
  try {
    await db.delete(users).where(eq(users.uid, uid));
  } catch (error) {
    console.error('Database account delete failed:', error);
    throw new Error('Failed to delete account data.', { cause: error });
  }
}

export async function submitToolFeedback(params: {
  uid?: string;
  email?: string;
  toolSlug: string;
  rating: number;
  message: string;
}) {
  try {
    let userId: number | null = null;
    if (params.uid) {
      const userRow = await getOrCreateUser({
        uid: params.uid,
        email: params.email ?? '',
      });
      userId = userRow.id;
    }

    const inserted = await db
      .insert(feedback)
      .values({
        userId,
        toolSlug: params.toolSlug,
        rating: params.rating,
        message: params.message,
      })
      .returning({
        id: feedback.id,
        toolSlug: feedback.toolSlug,
        rating: feedback.rating,
        createdAt: feedback.createdAt,
      });

    return inserted[0];
  } catch (error) {
    console.error('Database feedback insert failed:', error);
    throw new Error('Failed to submit feedback. Please try again later.', { cause: error });
  }
}
