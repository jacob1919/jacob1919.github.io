/**
 * INPUT: yaml, shared/types.ts
 * OUTPUT: Obsidian 兼容 YAML Frontmatter 解析、阅读时长估算、Slug 规范化与目录标题提取
 * POS: 构建期与测试共用的 Markdown 内容解析内核
 */

import { parse as parseYaml } from "yaml";
import type { PostItem, ReviewCategory, ReviewItem } from "./types";

export {
  createHeadingSlugger,
  extractHeadings,
  slugifyHeading,
} from "./headings";

export function parseFrontmatter(raw: string): {
  metadata: Record<string, unknown>;
  body: string;
} {
  const normalized = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");

  // Empty frontmatter block: ---\n---
  const emptyMatch = normalized.match(/^---\s*\n---(?:\s*\n([\s\S]*))?$/);
  if (emptyMatch) {
    return { metadata: {}, body: (emptyMatch[1] ?? "").trim() };
  }

  const match = normalized.match(
    /^---\s*\n([\s\S]*?)\n---(?:\s*\n([\s\S]*))?$/
  );

  if (!match) {
    return { metadata: {}, body: normalized.trim() };
  }

  const [, frontmatterBlock, body = ""] = match;

  try {
    const parsed = parseYaml(frontmatterBlock);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return {
        metadata: parsed as Record<string, unknown>,
        body: body.trim(),
      };
    }
  } catch {
    // Fall through to empty metadata on malformed YAML so one broken file doesn't break dev HMR
  }

  return { metadata: {}, body: body.trim() };
}

export function calculateReadTime(content: string): number {
  const cleanText = content.replace(/```[\s\S]*?```/g, "").trim();
  const cjkChars = (cleanText.match(/[\u4e00-\u9fa5]/g) || []).length;
  const words = cleanText
    .replace(/[\u4e00-\u9fa5]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil((cjkChars + words) / 300));
}

export function createExcerpt(content: string, maxLength = 140): string {
  const plain = content
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]+)\]\(.*?\)/g, "$1")
    .replace(/[#>*_`~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= maxLength) return plain;
  return plain.slice(0, maxLength).trim() + "...";
}

export function normalizeSlug(input: string): string {
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/\.md$/i, "")
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || `entry-${Date.now().toString(36)}`;
}

export function normalizeDate(rawDate: unknown): string {
  if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) {
    return rawDate.toISOString().slice(0, 10);
  }
  if (typeof rawDate === "string" && rawDate.trim()) {
    const trimmed = rawDate.trim();
    const match = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (match) {
      return `${match[1]}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
    }
    return trimmed.slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

export function parseTags(rawTags: unknown): string[] {
  if (Array.isArray(rawTags)) {
    return rawTags
      .map(t => String(t ?? "").trim())
      .filter(Boolean);
  }
  if (typeof rawTags === "string") {
    const trimmed = rawTags.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map(t => String(t ?? "").trim()).filter(Boolean);
        }
      } catch {
        // fallback to comma split
      }
    }
    return trimmed
      .split(/[,，]/)
      .map(t => t.trim())
      .filter(Boolean);
  }
  return [];
}

function parsePublished(rawPublished: unknown): boolean {
  if (rawPublished === undefined || rawPublished === null) return true;
  if (typeof rawPublished === "boolean") return rawPublished;
  if (typeof rawPublished === "number") return rawPublished === 1;
  if (typeof rawPublished === "string") {
    const v = rawPublished.trim().toLowerCase();
    return v === "true" || v === "published" || v === "1" || v === "yes";
  }
  return Boolean(rawPublished);
}

export function parsePostMarkdown(fileName: string, raw: string): PostItem {
  const { metadata, body } = parseFrontmatter(raw);
  const baseName = fileName.replace(/\.md$/i, "");
  const title =
    metadata.title !== undefined && metadata.title !== null && String(metadata.title).trim()
      ? String(metadata.title).trim()
      : baseName;
  const slug =
    metadata.slug !== undefined && metadata.slug !== null && String(metadata.slug).trim()
      ? String(metadata.slug).trim()
      : baseName;
  const date = normalizeDate(metadata.date);
  const tags = parseTags(metadata.tags);
  const excerpt =
    metadata.excerpt !== undefined && metadata.excerpt !== null && String(metadata.excerpt).trim()
      ? String(metadata.excerpt).trim()
      : createExcerpt(body);
  const published = parsePublished(metadata.published);

  return {
    slug,
    title,
    date,
    tags,
    excerpt,
    content: body,
    readTime: calculateReadTime(body),
    published,
    fileName: fileName.endsWith(".md") ? fileName : `${fileName}.md`,
  };
}

export function parseReviewMarkdown(fileName: string, raw: string): ReviewItem {
  const { metadata, body } = parseFrontmatter(raw);
  const baseName = fileName.replace(/\.md$/i, "");
  const title =
    metadata.title !== undefined && metadata.title !== null && String(metadata.title).trim()
      ? String(metadata.title).trim()
      : baseName;
  const slug =
    metadata.slug !== undefined && metadata.slug !== null && String(metadata.slug).trim()
      ? String(metadata.slug).trim()
      : baseName;
  const rawCat = String(metadata.category || "books").trim().toLowerCase();
  const category: ReviewCategory = rawCat || "books";

  const parsedRating = Number(metadata.rating);
  const rating = Number.isFinite(parsedRating)
    ? Math.min(10, Math.max(0, parsedRating))
    : 0;

  const parsedYear = Number(metadata.year);
  const year =
    metadata.year !== undefined && Number.isFinite(parsedYear) && parsedYear > 0
      ? parsedYear
      : undefined;

  const creator =
    metadata.creator !== undefined && metadata.creator !== null && String(metadata.creator).trim()
      ? String(metadata.creator).trim()
      : undefined;

  const date = normalizeDate(metadata.date);
  const tags = parseTags(metadata.tags);
  const excerpt =
    metadata.excerpt !== undefined && metadata.excerpt !== null && String(metadata.excerpt).trim()
      ? String(metadata.excerpt).trim()
      : createExcerpt(body);

  const coverImage =
    metadata.coverImage !== undefined && metadata.coverImage !== null && String(metadata.coverImage).trim()
      ? String(metadata.coverImage).trim()
      : undefined;

  const published = parsePublished(metadata.published);

  return {
    slug,
    title,
    category,
    rating,
    year,
    creator,
    date,
    tags,
    excerpt,
    coverImage,
    content: body,
    published,
    fileName: fileName.endsWith(".md") ? fileName : `${fileName}.md`,
  };
}
