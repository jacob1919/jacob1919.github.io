/**
 * INPUT: virtual:blog-content, @shared/types
 * OUTPUT: 零运行时解析开销的静态内容访问层（文章、测评、动态分类、站点配置与全文检索）
 * POS: 前端内容引擎核心
 */

import {
  categories,
  posts,
  reviews,
  siteConfig,
  statusMachine,
} from "virtual:blog-content";
import type {
  CategoryConfig,
  PostItem,
  ReviewCategory,
  ReviewItem,
  SiteConfig,
  SiteStatus,
  StatusMachine,
} from "@shared/types";

export function getSiteConfig(): SiteConfig {
  return siteConfig;
}

export function getStatusMachine(): StatusMachine {
  return statusMachine;
}

export function getCurrentStatus(): SiteStatus | undefined {
  return statusMachine.current?.state ?? siteConfig.status;
}

export function getCategories(): CategoryConfig[] {
  return categories;
}

export function getCategoryById(id: string | undefined): CategoryConfig | null {
  if (!id) return null;
  return categories.find(c => c.id === id) ?? null;
}

export function isValidReviewCategory(value: string | undefined): boolean {
  return Boolean(getCategoryById(value));
}

export function getAllPosts(): PostItem[] {
  return posts;
}

export function getPostBySlug(slug: string): PostItem | null {
  return (
    posts.find(
      p => p.slug === slug || p.fileName.replace(/\.md$/i, "") === slug
    ) ?? null
  );
}

export function getAllReviews(category?: ReviewCategory): ReviewItem[] {
  return category ? reviews.filter(r => r.category === category) : reviews;
}

export function getReviewBySlug(slug: string): ReviewItem | null {
  return (
    reviews.find(
      r => r.slug === slug || r.fileName.replace(/\.md$/i, "") === slug
    ) ?? null
  );
}

export function resolveAssetUrl(src?: string): string | undefined {
  if (!src) return src;
  if (
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:") ||
    src.startsWith("//") ||
    src.startsWith("#")
  ) {
    return src;
  }
  const base = import.meta.env.BASE_URL || "/";
  if (src.startsWith("/")) {
    if (base !== "/" && src.startsWith(base)) {
      return src;
    }
    return `${base.replace(/\/$/, "")}${src}`;
  }
  return src;
}

export interface UnifiedSearchResult {
  kind: "post" | "review";
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
  href: string;
  category?: ReviewCategory;
  rating?: number;
  creator?: string;
}

export function searchContent(
  query: string,
  postList: PostItem[],
  reviewList: ReviewItem[]
): UnifiedSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: UnifiedSearchResult[] = [];

  for (const post of postList) {
    const matched =
      post.title.toLowerCase().includes(q) ||
      post.tags.some(t => t.toLowerCase().includes(q)) ||
      post.excerpt.toLowerCase().includes(q) ||
      post.content.toLowerCase().includes(q);

    if (matched) {
      results.push({
        kind: "post",
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        date: post.date,
        tags: post.tags,
        href: `/blog/${encodeURIComponent(post.slug)}`,
      });
    }
  }

  for (const review of reviewList) {
    const matched =
      review.title.toLowerCase().includes(q) ||
      (review.creator?.toLowerCase().includes(q) ?? false) ||
      review.tags.some(t => t.toLowerCase().includes(q)) ||
      review.excerpt.toLowerCase().includes(q) ||
      review.content.toLowerCase().includes(q);

    if (matched) {
      results.push({
        kind: "review",
        slug: review.slug,
        title: review.title,
        excerpt: review.excerpt,
        date: review.date,
        tags: review.tags,
        href: `/about/${encodeURIComponent(review.category)}/${encodeURIComponent(review.slug)}`,
        category: review.category,
        rating: review.rating,
        creator: review.creator,
      });
    }
  }

  return results.sort((a, b) => b.date.localeCompare(a.date));
}
