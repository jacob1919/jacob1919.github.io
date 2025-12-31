import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, files, InsertFile, File, articles, InsertArticle, Article } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// File storage queries
export async function createFile(file: InsertFile): Promise<File> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.insert(files).values(file);
  const insertedFile = await db.select().from(files).where(eq(files.fileKey, file.fileKey!)).limit(1);
  return insertedFile[0]!;
}

export async function getUserFiles(userId: number): Promise<File[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  return db.select().from(files).where(eq(files.userId, userId)).orderBy(desc(files.createdAt));
}

export async function getFileById(fileId: number): Promise<File | undefined> {
  const db = await getDb();
  if (!db) {
    return undefined;
  }
  const result = await db.select().from(files).where(eq(files.id, fileId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateFile(fileId: number, updates: { fileName?: string; description?: string }): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.update(files).set(updates).where(eq(files.id, fileId));
}

export async function deleteFile(fileId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.delete(files).where(eq(files.id, fileId));
}

// Article queries
export async function createArticle(article: InsertArticle): Promise<Article> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.insert(articles).values(article);
  const insertedArticle = await db.select().from(articles).where(eq(articles.slug, article.slug!)).limit(1);
  return insertedArticle[0]!;
}

export async function getAllArticles(): Promise<Article[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  const result = await db.select().from(articles).where(eq(articles.published, "published")).orderBy(desc(articles.date));
  console.log('[getAllArticles] Found', result.length, 'published articles');
  return result;
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  const db = await getDb();
  if (!db) {
    return undefined;
  }
  const result = await db.select().from(articles).where(eq(articles.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateArticle(id: number, article: Partial<InsertArticle>): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.update(articles).set(article).where(eq(articles.id, id));
}

export async function deleteArticle(id: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.delete(articles).where(eq(articles.id, id));
}

// 获取用户的所有文章（包括草稿）
export async function getUserArticles(userId: number): Promise<Article[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  return db.select().from(articles).where(eq(articles.userId, userId)).orderBy(desc(articles.createdAt));
}
