---
title: "终端排版与 Markdown 渲染规范示例"
slug: "terminal-typography-and-markdown-guide"
date: "2026-10-20"
tags: ["Design", "Typography", "Markdown"]
excerpt: "展示本站在精致化复古终端主题下的各级标题、列表、引用块、数据表格与代码高亮渲染效果。"
published: true
---

这是一篇用于展示排版细节的示例文档。为了保证长文阅读的舒适度，正文字号设定在 `16px`，行高为 `1.85`，阅读区最大宽度控制在 `72ch`，并在右侧自动生成章节目录。

## 1. 文本样式与引用

在日常技术写作中，我们经常需要强调重点概念：例如使用 **粗体强调关键结论**，使用 *斜体表达补充语境*，或者使用内联代码如 `git rebase -i HEAD~3` 来标注命令与标识符。

> “Simplicity is prerequisite for reliability.”
> — Edsger W. Dijkstra

## 2. 代码高亮与复制

代码块支持语言标签显示、行号对齐以及右上角的一键复制：

```typescript
interface PostFrontmatter {
  title: string;
  slug: string;
  date: string;
  tags: string[];
  excerpt?: string;
  published: boolean;
}

export function formatReadingTime(content: string): number {
  const cleanText = content.replace(/```[\s\S]*?```/g, "").trim();
  const cjkChars = (cleanText.match(/[\u4e00-\u9fa5]/g) || []).length;
  const words = cleanText
    .replace(/[\u4e00-\u9fa5]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil((cjkChars + words) / 300));
}
```

## 3. 结构化表格

| 模块路径 | 存储位置 | 用途说明 |
| :--- | :--- | :--- |
| `/blog` | `content/posts/*.md` | 技术文章、工程复盘、日常随笔 |
| `/about` | `content/reviews/*.md` | 联系方式与书籍、影视、音乐、游戏测评 |
| `/tags` | 自动聚合索引 | 按主题标签检索全站文章与测评 |
| `/search` | 客户端全文检索 | 跨文章与测评的实时关键词过滤 |

## 4. 清单与列表

- [x] 移除数据库、云盘与在线后台，回归纯静态架构
- [x] 建立护眼的磷光终端配色方案与极简界面
- [x] 适配 Obsidian YAML Frontmatter 与 GitHub Pages 自动发布
- [ ] 写下你的第一篇真正想发布的文章
