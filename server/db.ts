import { eq, desc, isNull, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, files, InsertFile, File, articles, InsertArticle, Article, reviews, InsertReview, Review, folders, InsertFolder, Folder } from "../drizzle/schema";
import { ENV } from './_core/env';
import { storageCreateFolder, storageDeleteFolder, storageRenameFolder, storageMoveFile, storageDeleteFile } from "./storage";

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

export async function getUserFiles(userId: number, folderId?: number | null): Promise<File[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }

  if (folderId === undefined) {
    // Return all files
    return db.select().from(files).where(eq(files.userId, userId)).orderBy(desc(files.createdAt));
  }

  if (folderId === null) {
    // Return only root files (folderId is null)
    return db.select().from(files).where(and(eq(files.userId, userId), isNull(files.folderId))).orderBy(desc(files.createdAt));
  }

  // Return files in specific folder
  return db.select().from(files).where(and(eq(files.userId, userId), eq(files.folderId, folderId))).orderBy(desc(files.createdAt));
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

// Folder queries
export async function createFolder(folder: InsertFolder): Promise<Folder> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.insert(folders).values(folder);
  const insertedFolders = await db.select().from(folders).where(eq(folders.userId, folder.userId)).orderBy(desc(folders.createdAt));
  const newFolder = insertedFolders[0]!;

  // 在文件系统中创建对应的文件夹目录
  // 使用 folders/{userId}/{folderId} 作为存储路径
  await storageCreateFolder(`folders/${folder.userId}/${newFolder.id}`);

  return newFolder;
}

export async function getUserFolders(userId: number): Promise<Folder[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  // Get top-level folders (parentId is null)
  return db.select().from(folders).where(eq(folders.userId, userId)).orderBy(desc(folders.createdAt));
}

export async function getFolderById(folderId: number): Promise<Folder | undefined> {
  const db = await getDb();
  if (!db) {
    return undefined;
  }
  const result = await db.select().from(folders).where(eq(folders.id, folderId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateFolder(folderId: number, updates: { name?: string }): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.update(folders).set(updates).where(eq(folders.id, folderId));
  // 注意：重命名文件夹不重命名文件系统目录，因为那会影响所有文件的路径
}

export async function deleteFolder(folderId: number, userId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // 先删除文件系统中的文件夹目录
  await storageDeleteFolder(`folders/${userId}/${folderId}`);

  // Then, move all files in this folder to root (set folderId to null)
  await db.update(files).set({ folderId: null }).where(eq(files.folderId, folderId));

  // Then delete the folder
  await db.delete(folders).where(eq(folders.id, folderId));
}

export async function moveFileToFolder(fileId: number, folderId: number | null, userId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Get the file to know its current location
  const fileRecords = await db.select().from(files).where(eq(files.id, fileId)).limit(1);
  if (fileRecords.length === 0) {
    throw new Error("File not found");
  }
  const file = fileRecords[0]!;

  const oldKey = file.fileKey;
  let newKey = oldKey;

  if (folderId === null) {
    // Moving to root: extract filename and create new key in files/{userId}/
    const fileName = oldKey.split('/').pop() || oldKey;
    newKey = `files/${userId}/${fileName}`;
  } else {
    // Moving to folder: create new key in folders/{userId}/{folderId}/
    const fileName = oldKey.split('/').pop() || oldKey;
    newKey = `folders/${userId}/${folderId}/${fileName}`;
  }

  // Only move if the key actually changed
  if (oldKey !== newKey) {
    // Move the file in storage
    await storageMoveFile(oldKey, newKey);

    // Update the database with new key and url
    const newUrl = `http://localhost:3000/uploads/${newKey.split('/').map(s => encodeURIComponent(s)).join('/')}`;

    await db.update(files)
      .set({ folderId, fileKey: newKey, fileUrl: newUrl })
      .where(eq(files.id, fileId));
  } else {
    // Just update the folderId in database
    await db.update(files).set({ folderId }).where(eq(files.id, fileId));
  }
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

// Reviews CRUD operations
export async function createReview(review: InsertReview): Promise<Review> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.insert(reviews).values(review);
  const insertedReview = await db.select().from(reviews).where(eq(reviews.slug, review.slug!)).limit(1);
  return insertedReview[0]!;
}

export async function getAllReviews(): Promise<Review[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  const result = await db.select().from(reviews).where(eq(reviews.published, "published")).orderBy(desc(reviews.createdAt));
  console.log('[getAllReviews] Found', result.length, 'published reviews');
  return result;
}

export async function getReviewsByCategory(category: string): Promise<Review[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  return db.select().from(reviews).where(eq(reviews.category, category as any)).orderBy(desc(reviews.createdAt));
}

export async function getReviewBySlug(slug: string): Promise<Review | undefined> {
  const db = await getDb();
  if (!db) {
    return undefined;
  }
  const result = await db.select().from(reviews).where(eq(reviews.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateReview(id: number, review: Partial<InsertReview>): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.update(reviews).set(review).where(eq(reviews.id, id));
}

export async function deleteReview(id: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.delete(reviews).where(eq(reviews.id, id));
}

export async function getUserReviews(userId: number): Promise<Review[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  return db.select().from(reviews).where(eq(reviews.userId, userId)).orderBy(desc(reviews.createdAt));
}

// ============ 文件夹树和面包屑功能 ============

// 获取文件夹的面包屑路径（从根到当前文件夹）
export async function getFolderBreadcrumb(folderId: number): Promise<Array<{ id: number; name: string }>> {
  const db = await getDb();
  if (!db) {
    return [];
  }

  const breadcrumb: Array<{ id: number; name: string }> = [];
  let currentFolderId: number | null = folderId;

  while (currentFolderId !== null) {
    const folder = await getFolderById(currentFolderId);
    if (!folder) break;

    breadcrumb.unshift({ id: folder.id, name: folder.name });
    currentFolderId = folder.parentId;
  }

  return breadcrumb;
}

// 获取指定文件夹的直接子文件夹
export async function getSubfolders(parentId: number | null, userId: number): Promise<Folder[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }

  if (parentId === null) {
    // 获取顶级文件夹
    return db.select()
      .from(folders)
      .where(and(eq(folders.userId, userId), isNull(folders.parentId)))
      .orderBy(desc(folders.createdAt));
  } else {
    // 获取指定文件夹的子文件夹
    return db.select()
      .from(folders)
      .where(and(eq(folders.userId, userId), eq(folders.parentId, parentId)))
      .orderBy(desc(folders.createdAt));
  }
}

// 递归获取文件夹树结构
export async function getFolderTree(userId: number, parentId: number | null = null): Promise<Array<Folder & { children?: any[] }>> {
  const db = await getDb();
  if (!db) {
    return [];
  }

  const parentFolders = await getSubfolders(parentId, userId);

  const tree = await Promise.all(
    parentFolders.map(async (folder) => {
      const children = await getFolderTree(userId, folder.id);
      return {
        ...folder,
        children: children.length > 0 ? children : undefined,
      };
    })
  );

  return tree;
}

// 递归删除文件夹及其所有子文件夹和文件
export async function deleteFolderRecursive(folderId: number, userId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // 递归删除所有子文件夹
  const subfolders = await getSubfolders(folderId, userId);
  for (const subfolder of subfolders) {
    await deleteFolderRecursive(subfolder.id, userId);
  }

  // 删除该文件夹下的所有文件
  const folderFiles = await getUserFiles(userId, folderId);
  for (const file of folderFiles) {
    await storageDeleteFile(file.fileKey);
  }
  await db.delete(files).where(eq(files.folderId, folderId));

  // 删除文件夹本身
  await db.delete(folders).where(eq(folders.id, folderId));
}
