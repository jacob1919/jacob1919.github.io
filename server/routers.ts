/**
 * INPUT: db.ts（数据库操作）, storage.ts（文件存储）
 * OUTPUT: tRPC路由定义（auth/files/articles/reviews），导出AppRouter类型
 * POS: API路由中心，所有前后端通信接口的集合
 *
 * 一旦我被更新，务必更新我的开头注释以及 server/MEMORY.md
 */

import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { createFile, getUserFiles, deleteFile, updateFile, createArticle, getAllArticles, getArticleBySlug, updateArticle, deleteArticle, getUserArticles, createReview, getAllReviews, getReviewsByCategory, getReviewBySlug, updateReview, deleteReview, getUserReviews, createFolder, getUserFolders, updateFolder, deleteFolder, moveFileToFolder, getFolderTree, getFolderBreadcrumb, getSubfolders } from "./db";
import type { InsertReview } from "../drizzle/schema";
import { storagePut } from "./storage";

// Helper function to parse markdown frontmatter
function parseFrontmatter(content: string): { metadata: Record<string, any>, body: string } {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);
  
  if (!match) {
    return { metadata: {}, body: content };
  }
  
  const [, frontmatter, body] = match;
  const metadata: Record<string, any> = {};
  
  frontmatter.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split(':');
    if (key && valueParts.length > 0) {
      const value = valueParts.join(':').trim();
      metadata[key.trim()] = value.replace(/^["']|["']$/g, '');
    }
  });
  
  return { metadata, body };
}

// Helper function to generate slug from title
function generateSlug(title: string): string {
  // 添加时间戳确保唯一性
  const timestamp = Date.now().toString(36);
  const baseSlug = title
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, '')  // 保留中文字符
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .substring(0, 50);  // 限制长度
  return baseSlug ? `${baseSlug}-${timestamp}` : `post-${timestamp}`;
}

// Helper function to calculate read time
function calculateReadTime(content: string): number {
  const wordsPerMinute = 200;
  const wordCount = content.split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  files: router({
    list: protectedProcedure.query(({ ctx }) => getUserFiles(ctx.user.id)),
    upload: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(),
        mimeType: z.string(),
        description: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const buffer = Buffer.from(input.fileData, 'base64');
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8);
        const fileKey = `files/${ctx.user.id}/${timestamp}-${random}-${input.fileName}`;
        
        const { url } = await storagePut(fileKey, buffer, input.mimeType);
        
        const file = await createFile({
          userId: ctx.user.id,
          fileName: input.fileName,
          fileKey,
          fileUrl: url,
          mimeType: input.mimeType,
          fileSize: buffer.length,
          description: input.description,
        });
        
        // Auto-parse markdown files as articles
        if (input.mimeType === 'text/markdown' || input.fileName.endsWith('.md')) {
          const content = buffer.toString('utf-8');
          const { metadata, body } = parseFrontmatter(content);
          
          const title = metadata.title || input.fileName.replace('.md', '');
          const slug = generateSlug(title);
          const author = metadata.author || ctx.user.name || 'Anonymous';
          const excerpt = metadata.excerpt || body.substring(0, 200) + '...';
          const tags = metadata.tags ? JSON.stringify(metadata.tags.split(',').map((t: string) => t.trim())) : '[]';
          const image = metadata.image || '/images/article-placeholder.png';
          
          try {
            await createArticle({
              userId: ctx.user.id,
              fileId: file.id,
              title,
              slug,
              excerpt,
              content: body,
              author,
              date: metadata.date ? new Date(metadata.date) : new Date(),
              readTime: calculateReadTime(body),
              image,
              tags,
              published: (metadata.published === 'true' || metadata.published === true || metadata.published === '1') ? 'published' : 'draft',
            });
          } catch (error) {
            console.error('Failed to create article from markdown:', error);
          }
        }
        
        return file;
      }),
    delete: protectedProcedure
      .input(z.object({ fileId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const userFiles = await getUserFiles(ctx.user.id);
        const fileExists = userFiles.some(f => f.id === input.fileId);

        if (!fileExists) {
          throw new Error("File not found or unauthorized");
        }

        await deleteFile(input.fileId);
        return { success: true };
      }),

    // 上传图片（专门用于文档编辑器中的图片）
    uploadImage: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        // 验证是否为图片类型
        if (!input.mimeType.startsWith('image/')) {
          throw new Error('只支持图片文件');
        }

        // 文件大小限制（10MB）
        const buffer = Buffer.from(input.fileData, 'base64');
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (buffer.length > maxSize) {
          throw new Error('图片大小不能超过 10MB');
        }

        // 存储到 images 文件夹（不会出现在文档列表中）
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8);
        const fileKey = `images/${ctx.user.id}/${timestamp}-${random}-${input.fileName}`;

        const { url } = await storagePut(fileKey, buffer, input.mimeType);

        // 返回图片 URL，不创建数据库记录（不占用文件列表空间）
        return { url };
      }),

    // 新建 Markdown 文档（支持 Blog 文章或 Review）
    createDocument: protectedProcedure
      .input(z.object({
        title: z.string().min(1).max(200),
        content: z.string(),
        description: z.string().optional(),
        publishType: z.enum(['blog', 'review']).optional(),
        category: z.enum(['books', 'movies', 'music', 'games']).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const isReview = input.publishType === 'review';
        const category = input.category || 'books';

        const fileName = `${input.title}.md`;
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8);
        const fileKey = `documents/${ctx.user.id}/${timestamp}-${random}-${fileName}`;

        // 准备 Markdown 内容（添加 frontmatter）
        const frontmatter = isReview
          ? `---
title: ${input.title}
category: ${category}
published: false
---
`
          : `---
title: ${input.title}
published: false
---
`;

        const fullContent = frontmatter + input.content;
        const buffer = Buffer.from(fullContent, 'utf-8');

        const { url } = await storagePut(fileKey, buffer, 'text/markdown');

        const file = await createFile({
          userId: ctx.user.id,
          fileName,
          fileKey,
          fileUrl: url,
          mimeType: 'text/markdown',
          fileSize: buffer.length,
          description: input.description || (isReview ? `Review: ${category}` : '新建文档'),
        });

        if (isReview) {
          // 创建 Review 记录
          const slug = generateSlug(input.title);

          const review = await createReview({
            userId: ctx.user.id,
            fileId: file.id,
            title: input.title,
            slug,
            category,
            content: input.content,
            author: ctx.user.name || 'Dev User',
            rating: 0,
            coverImage: '/images/review-placeholder.png',
            tags: '[]',
            published: 'draft',
          });

          return { file, review };
        } else {
          // 创建 Article 记录
          const slug = generateSlug(input.title);
          const excerpt = input.content.substring(0, 200) + '...';

          const article = await createArticle({
            userId: ctx.user.id,
            fileId: file.id,
            title: input.title,
            slug,
            excerpt,
            content: input.content,
            author: ctx.user.name || 'Dev User',
            date: new Date(),
            readTime: calculateReadTime(input.content),
            image: '/images/article-placeholder.png',
            tags: '[]',
            published: 'draft',
          });

          return { file, article };
        }
      }),

    // 获取用户的所有文档（文件 + 关联的文章或 review）
    getDocuments: protectedProcedure.query(async ({ ctx }) => {
      const files = await getUserFiles(ctx.user.id);
      const articles = await getUserArticles(ctx.user.id);
      const reviews = await getUserReviews(ctx.user.id);

      // 合并数据：文件 + 对应的文章或 review 信息
      const documents = files.map(file => {
        const article = articles.find(a => a.fileId === file.id);
        const review = reviews.find(r => r.fileId === file.id);

        // 优先返回 review（如果存在），否则返回 article
        if (review) {
          return {
            ...file,
            article: null,
            review: {
              id: review.id,
              title: review.title,
              slug: review.slug,
              published: review.published,
              category: review.category,
              rating: review.rating,
              year: review.year,
              coverImage: review.coverImage,
              tags: review.tags,
              content: review.content,
            },
          };
        }

        return {
          ...file,
          article: article ? {
            id: article.id,
            title: article.title,
            slug: article.slug,
            published: article.published,
            excerpt: article.excerpt,
            readTime: article.readTime,
            tags: article.tags,
            content: article.content,
          } : null,
          review: null,
        };
      });

      // 按创建时间倒序排列
      return documents.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }),

    // 切换文章发布状态
    togglePublish: protectedProcedure
      .input(z.object({ articleId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const articles = await getUserArticles(ctx.user.id);
        const article = articles.find(a => a.id === input.articleId);

        if (!article) {
          throw new Error("Article not found or unauthorized");
        }

        const newStatus = article.published === 'published' ? 'draft' : 'published';
        console.log('[togglePublish] Article', input.articleId, 'changing from', article.published, 'to', newStatus);
        await updateArticle(input.articleId, { published: newStatus });

        return { success: true, published: newStatus };
      }),

    // 切换 Review 发布状态
    toggleReviewPublish: protectedProcedure
      .input(z.object({ reviewId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const reviews = await getUserReviews(ctx.user.id);
        const review = reviews.find(r => r.id === input.reviewId);

        if (!review) {
          throw new Error("Review not found or unauthorized");
        }

        const newStatus = review.published === 'published' ? 'draft' : 'published';
        console.log('[toggleReviewPublish] Review', input.reviewId, 'changing from', review.published, 'to', newStatus);
        await updateReview(input.reviewId, { published: newStatus });

        return { success: true, published: newStatus };
      }),

    // 更新文章内容
    updateDocument: protectedProcedure
      .input(z.object({
        articleId: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        excerpt: z.string().optional(),
        tags: z.string().optional(),
        image: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const articles = await getUserArticles(ctx.user.id);
        const article = articles.find(a => a.id === input.articleId);

        if (!article) {
          throw new Error("Article not found or unauthorized");
        }

        const updates: any = {
          title: input.title,
          content: input.content,
          excerpt: input.excerpt,
          tags: input.tags,
          image: input.image,
        };

        // 如果标题改变，更新 slug
        if (input.title && input.title !== article.title) {
          updates.slug = generateSlug(input.title);
        }

        if (input.content) {
          updates.readTime = calculateReadTime(input.content);
        }

        await updateArticle(input.articleId, updates);
        return { success: true };
      }),

    // 更新 Review 内容
    updateReviewDocument: protectedProcedure
      .input(z.object({
        reviewId: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        tags: z.string().optional(),
        coverImage: z.string().optional(),
        rating: z.number().min(0).max(10).optional(),
        year: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const reviews = await getUserReviews(ctx.user.id);
        const review = reviews.find(r => r.id === input.reviewId);

        if (!review) {
          throw new Error("Review not found or unauthorized");
        }

        const updates: any = {
          title: input.title,
          content: input.content,
          tags: input.tags,
          coverImage: input.coverImage,
          rating: input.rating,
          year: input.year,
        };

        // 如果标题改变，更新 slug
        if (input.title && input.title !== review.title) {
          updates.slug = generateSlug(input.title);
        }

        await updateReview(input.reviewId, updates);
        return { success: true };
      }),

    // 重命名文档（同时更新文件名和文章标题）
    renameFile: protectedProcedure
      .input(z.object({
        fileId: z.number(),
        newTitle: z.string().min(1).max(200),
      }))
      .mutation(async ({ ctx, input }) => {
        const userFiles = await getUserFiles(ctx.user.id);
        const file = userFiles.find(f => f.id === input.fileId);

        if (!file) {
          throw new Error("File not found or unauthorized");
        }

        // 更新文件名（.md 后缀）
        const newFileName = `${input.newTitle}.md`;
        await updateFile(input.fileId, { fileName: newFileName });

        // 如果有关联的文章，也更新文章标题
        const userArticles = await getUserArticles(ctx.user.id);
        const article = userArticles.find(a => a.fileId === input.fileId);

        if (article) {
          const updates: any = { title: input.newTitle };
          // 如果标题改变，更新 slug
          if (input.newTitle !== article.title) {
            updates.slug = generateSlug(input.newTitle);
          }
          await updateArticle(article.id, updates);
        }

        // 如果有关联的 review，也更新 review 标题
        const userReviews = await getUserReviews(ctx.user.id);
        const review = userReviews.find(r => r.fileId === input.fileId);

        if (review) {
          const updates: any = { title: input.newTitle };
          // 如果标题改变，更新 slug
          if (input.newTitle !== review.title) {
            updates.slug = generateSlug(input.newTitle);
          }
          await updateReview(review.id, updates);
        }

        return { success: true };
      }),

    // 获取用户的所有文件夹
    getFolders: protectedProcedure.query(({ ctx }) => getUserFolders(ctx.user.id)),

    // 创建文件夹
    createFolder: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(100),
      }))
      .mutation(async ({ ctx, input }) => {
        return createFolder({
          userId: ctx.user.id,
          name: input.name,
        });
      }),

    // 重命名文件夹
    renameFolder: protectedProcedure
      .input(z.object({
        folderId: z.number(),
        name: z.string().min(1).max(100),
      }))
      .mutation(async ({ ctx, input }) => {
        const userFolders = await getUserFolders(ctx.user.id);
        const folder = userFolders.find(f => f.id === input.folderId);

        if (!folder) {
          throw new Error("Folder not found or unauthorized");
        }

        await updateFolder(input.folderId, { name: input.name });
        return { success: true };
      }),

    // 删除文件夹
    deleteFolder: protectedProcedure
      .input(z.object({
        folderId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const userFolders = await getUserFolders(ctx.user.id);
        const folder = userFolders.find(f => f.id === input.folderId);

        if (!folder) {
          throw new Error("Folder not found or unauthorized");
        }

        await deleteFolder(input.folderId, ctx.user.id);
        return { success: true };
      }),

    // 移动文件到文件夹
    moveFile: protectedProcedure
      .input(z.object({
        fileId: z.number(),
        folderId: z.number().nullable(), // null for root
      }))
      .mutation(async ({ ctx, input }) => {
        const userFiles = await getUserFiles(ctx.user.id);
        const file = userFiles.find(f => f.id === input.fileId);

        if (!file) {
          throw new Error("File not found or unauthorized");
        }

        // If folderId is provided, verify it belongs to the user
        if (input.folderId !== null) {
          const userFolders = await getUserFolders(ctx.user.id);
          const folder = userFolders.find(f => f.id === input.folderId);
          if (!folder) {
            throw new Error("Folder not found or unauthorized");
          }
        }

        await moveFileToFolder(input.fileId, input.folderId, ctx.user.id);
        return { success: true };
      }),

    // 获取文件夹中的文件
    getFilesInFolder: protectedProcedure
      .input(z.object({
        folderId: z.number().nullable(),
      }))
      .query(({ ctx, input }) => getUserFiles(ctx.user.id, input.folderId)),

    // 获取文件夹树（用于树形显示）
    getFolderTree: protectedProcedure
      .input(z.object({
        parentId: z.number().nullable().optional(),
      }))
      .query(({ ctx, input }) => getFolderTree(ctx.user.id, input.parentId ?? null)),

    // 获取文件夹面包屑（用于导航）
    getFolderBreadcrumb: protectedProcedure
      .input(z.object({
        folderId: z.number(),
      }))
      .query(({ ctx, input }) => getFolderBreadcrumb(input.folderId)),

    // 获取子文件夹列表
    getSubfolders: protectedProcedure
      .input(z.object({
        parentId: z.number().nullable(),
      }))
      .query(({ ctx, input }) => getSubfolders(input.parentId, ctx.user.id)),
  }),

  articles: router({
    list: publicProcedure.query(() => getAllArticles()),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(({ input }) => getArticleBySlug(input.slug)),
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        content: z.string(),
        excerpt: z.string().optional(),
        author: z.string(),
        tags: z.string().optional(),
        image: z.string().optional(),
        published: z.enum(['draft', 'published']).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const slug = generateSlug(input.title);
        const readTime = calculateReadTime(input.content);
        
        return createArticle({
          userId: ctx.user.id,
          title: input.title,
          slug,
          content: input.content,
          excerpt: input.excerpt || input.content.substring(0, 200) + '...',
          author: input.author,
          readTime,
          tags: input.tags || '[]',
          image: input.image || '/images/article-placeholder.png',
          published: input.published || 'draft',
        });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        excerpt: z.string().optional(),
        tags: z.string().optional(),
        image: z.string().optional(),
        published: z.enum(['draft', 'published']).optional(),
      }))
      .mutation(async ({ input }) => {
        const updates: any = { ...input };
        delete updates.id;
        
        if (input.title) {
          updates.slug = generateSlug(input.title);
        }
        if (input.content) {
          updates.readTime = calculateReadTime(input.content);
        }

        await updateArticle(input.id, updates);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteArticle(input.id);
        return { success: true };
      }),
  }),

  reviews: router({
    list: publicProcedure.query(() => getAllReviews()),
    getByCategory: publicProcedure
      .input(z.object({ category: z.enum(['books', 'movies', 'music', 'games']) }))
      .query(({ input }) => getReviewsByCategory(input.category)),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(({ input }) => getReviewBySlug(input.slug)),
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        slug: z.string(),
        category: z.enum(['books', 'movies', 'music', 'games']),
        content: z.string(),
        rating: z.number().min(0).max(10).optional(),
        year: z.number().optional(),
        coverImage: z.string().optional(),
        tags: z.string().optional(),
        published: z.enum(['draft', 'published']).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createReview({
          userId: ctx.user.id,
          title: input.title,
          slug: input.slug,
          category: input.category,
          content: input.content,
          author: ctx.user.name || 'Dev User',
          rating: input.rating || 0,
          year: input.year,
          coverImage: input.coverImage || '/images/review-placeholder.png',
          tags: input.tags || '[]',
          published: input.published || 'draft',
        });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        rating: z.number().min(0).max(10).optional(),
        year: z.number().optional(),
        coverImage: z.string().optional(),
        tags: z.string().optional(),
        published: z.enum(['draft', 'published']).optional(),
      }))
      .mutation(async ({ input }) => {
        const updates: any = { ...input };
        delete updates.id;
        await updateReview(input.id, updates);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteReview(input.id);
        return { success: true };
      }),
    getUserReviews: protectedProcedure.query(({ ctx }) => getUserReviews(ctx.user.id)),
  }),
});

export type AppRouter = typeof appRouter;
