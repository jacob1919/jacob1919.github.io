/**
 * INPUT: virtual:blog-content（构建期编译后的静态内容）, @shared/types
 * OUTPUT: 零运行时解析开销的内容读取、检索与路径辅助函数
 * POS: 纯静态内容访问层（无后端 API、无草稿泄露）
 */

import { posts, reviews, siteConfig } from "virtual:blog-content";
import type {
  PostItem,
  ReviewCategory,
  ReviewItem,
  SiteConfig,
} from "@shared/types";

export const VALID_REVIEW_CATEGORIES: readonly ReviewCategory[] = [
  "books",
  "movies",
  "music",
  "games",
];

export function isValidReviewCategory(
  value: string | undefined
): value is ReviewCategory {
  return Boolean(
    value && VALID_REVIEW_CATEGORIES.includes(value as ReviewCategory)
  );
}

export function getSiteConfig(): SiteConfig {
  return siteConfig;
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
        href: `/about/${review.category}/${encodeURIComponent(review.slug)}`,
        category: review.category,
        rating: review.rating,
        creator: review.creator,
      });
    }
  }

  return results.sort((a, b) => b.date.localeCompare(a.date));
}
