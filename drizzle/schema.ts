import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Files table for storing file metadata and S3 references
export const files = mysqlTable("files", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull().unique(), // S3 key
  fileUrl: text("fileUrl").notNull(), // S3 public URL
  mimeType: varchar("mimeType", { length: 100 }),
  fileSize: int("fileSize"), // in bytes
  description: text("description"),
  folderId: int("folderId"), // Reference to folder (null for root files)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type File = typeof files.$inferSelect;
export type InsertFile = typeof files.$inferInsert;

// Folders table for organizing files
export const folders = mysqlTable("folders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  parentId: int("parentId"), // For nested folders (null for top-level folders)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Folder = typeof folders.$inferSelect;
export type InsertFolder = typeof folders.$inferInsert;

// Articles table for storing blog posts
export const articles = mysqlTable("articles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Author
  fileId: int("fileId"), // Reference to the source markdown file
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(), // URL-friendly identifier
  excerpt: text("excerpt"),
  content: text("content").notNull(), // Markdown content
  author: varchar("author", { length: 100 }).notNull(),
  date: timestamp("date").defaultNow().notNull(),
  readTime: int("readTime").default(5).notNull(), // in minutes
  image: text("image"), // Cover image URL
  tags: text("tags"), // JSON array of tags
  published: mysqlEnum("published", ["draft", "published"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Article = typeof articles.$inferSelect;
export type InsertArticle = typeof articles.$inferInsert;

// Reviews table for storing personal reviews (books, movies, music, games)
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Author
  fileId: int("fileId"), // Reference to the source markdown file
  title: varchar("title", { length: 255 }).notNull(), // Work title (book name, movie name, etc.)
  slug: varchar("slug", { length: 255 }).notNull().unique(), // URL-friendly identifier
  category: mysqlEnum("category", ["books", "movies", "music", "games"]).notNull(), // Review category
  content: text("content").notNull(), // Markdown review content
  author: varchar("author", { length: 100 }).notNull(), // Review author
  rating: int("rating").default(0), // Rating 0-10
  year: int("year"), // Release year
  coverImage: text("coverImage"), // Cover image URL
  tags: text("tags"), // JSON array of tags
  published: mysqlEnum("published", ["draft", "published"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;