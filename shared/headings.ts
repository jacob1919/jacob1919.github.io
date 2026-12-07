/**
 * INPUT: shared/types.ts
 * OUTPUT: 零依赖的标题 Slug 生成、去重器与目录提取工具（前后端通用）
 * POS: 浏览器端与构建期共享的轻量级标题锚点内核（不引入 yaml）
 */

import type { TocHeading } from "./types";

export function slugifyHeading(text: string): string {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "section";
}

export function createHeadingSlugger() {
  const seen = new Map<string, number>();
  return (text: string): string => {
    const base = slugifyHeading(text);
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
}

function stripInlineMarkdown(line: string): string {
  return line
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/\\([\\`*_{}[\]()#+\-.!])/g, "$1")
    .trim();
}

export function extractHeadings(markdown: string): TocHeading[] {
  const withoutCode = markdown
    .replace(/\r\n/g, "\n")
    .replace(/```[\s\S]*?```/g, "");
  const headings: TocHeading[] = [];
  const nextSlug = createHeadingSlugger();

  for (const line of withoutCode.split("\n")) {
    const match = line.match(/^(#{1,3})\s+(.+?)\s*#*\s*$/);
    if (!match) continue;
    const level = match[1].length;
    const text = stripInlineMarkdown(match[2]);
    if (!text) continue;
    headings.push({
      id: nextSlug(text),
      text,
      level,
    });
  }

  return headings;
}
