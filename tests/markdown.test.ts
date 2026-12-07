import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  calculateReadTime,
  createHeadingSlugger,
  extractHeadings,
  parseFrontmatter,
  parsePostMarkdown,
  parseReviewMarkdown,
} from "../shared/markdown";

describe("YAML Frontmatter & Markdown Engine", () => {
  it("parses Obsidian-style YAML block lists and unquoted dates", () => {
    const raw = `---
title: Obsidian 笔记兼容测试
slug: obsidian-compat
date: 2026-10-21
tags:
  - Architecture
  - Notes
  - 中文标签
published: true
---

正文内容。`;

    const post = parsePostMarkdown("obsidian-compat.md", raw);
    expect(post.title).toBe("Obsidian 笔记兼容测试");
    expect(post.slug).toBe("obsidian-compat");
    expect(post.date).toBe("2026-10-21");
    expect(post.tags).toEqual(["Architecture", "Notes", "中文标签"]);
    expect(post.published).toBe(true);
    expect(post.content).toBe("正文内容。");
  });

  it("handles escaped quotes, colons, and empty frontmatter cleanly", () => {
    const quoted = `---
title: "He said \\"Hello\\": A Note"
excerpt: "Colon: works & \\"quotes\\" decode"
published: false
---

Body paragraph.`;

    const post = parsePostMarkdown("quoted.md", quoted);
    expect(post.title).toBe('He said "Hello": A Note');
    expect(post.excerpt).toBe('Colon: works & "quotes" decode');
    expect(post.published).toBe(false);

    const emptyFm = parseFrontmatter("---\n---\n\nJust body.");
    expect(emptyFm.metadata).toEqual({});
    expect(emptyFm.body).toBe("Just body.");
  });

  it("parses review metadata with clamping and category validation", () => {
    const raw = `---
title: "Disco Elysium"
category: "games"
rating: 12
year: 2019
creator: "ZA/UM"
tags:
  - CRPG
  - 叙事
---

Masterpiece.`;

    const review = parseReviewMarkdown("disco-elysium.md", raw);
    expect(review.slug).toBe("disco-elysium");
    expect(review.category).toBe("games");
    expect(review.rating).toBe(10);
    expect(review.year).toBe(2019);
    expect(review.creator).toBe("ZA/UM");
    expect(review.tags).toEqual(["CRPG", "叙事"]);

    const customCat = parseReviewMarkdown(
      "podcast.md",
      "---\ncategory: podcasts\nrating: -3\n---\nText"
    );
    expect(customCat.category).toBe("podcasts");
    expect(customCat.rating).toBe(0);
  });

  it("extracts headings consistently with deduplication and stripped links", () => {
    const md = [
      "# 引言",
      "## [相关链接](https://example.com) 与 **粗体**",
      "```md",
      "## 代码块里的伪标题",
      "```",
      "## 总结",
      "### 细节",
      "## 总结",
    ].join("\n");

    const headings = extractHeadings(md);
    expect(headings).toEqual([
      { id: "引言", text: "引言", level: 1 },
      { id: "相关链接-与-粗体", text: "相关链接 与 粗体", level: 2 },
      { id: "总结", text: "总结", level: 2 },
      { id: "细节", text: "细节", level: 3 },
      { id: "总结-2", text: "总结", level: 2 },
    ]);

    const nextSlug = createHeadingSlugger();
    expect(nextSlug("总结")).toBe("总结");
    expect(nextSlug("总结")).toBe("总结-2");
    expect(nextSlug("总结")).toBe("总结-3");
  });

  it("calculates read time for mixed CJK and English content", () => {
    expect(calculateReadTime("短文本")).toBe(1);
    expect(calculateReadTime("字".repeat(650))).toBe(3);
  });

  it("validates all repository content files parse cleanly", () => {
    const rootDir = path.resolve(import.meta.dirname, "..");
    const siteJson = JSON.parse(
      fs.readFileSync(path.join(rootDir, "content", "site.json"), "utf-8")
    );
    expect(siteJson.title).toBeTruthy();
    expect(siteJson.author).toBeTruthy();

    const postFiles = fs
      .readdirSync(path.join(rootDir, "content", "posts"))
      .filter(f => f.endsWith(".md"));
    expect(postFiles.length).toBeGreaterThan(0);
    for (const file of postFiles) {
      const post = parsePostMarkdown(
        file,
        fs.readFileSync(path.join(rootDir, "content", "posts", file), "utf-8")
      );
      expect(post.title).toBeTruthy();
      expect(post.slug).toBeTruthy();
    }

    const reviewFiles = fs
      .readdirSync(path.join(rootDir, "content", "reviews"))
      .filter(f => f.endsWith(".md"));
    expect(reviewFiles.length).toBeGreaterThan(0);
    for (const file of reviewFiles) {
      const review = parseReviewMarkdown(
        file,
        fs.readFileSync(path.join(rootDir, "content", "reviews", file), "utf-8")
      );
      expect(review.title).toBeTruthy();
      expect(["books", "movies", "music", "games"]).toContain(review.category);
    }
  });
});
