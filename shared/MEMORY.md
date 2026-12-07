# Shared 共享层

## 核心文件清单

| 文件 | 地位 | 功能 |
|------|------|------|
| `types.ts` | 类型中心 | 定义 `PostItem`、`ReviewItem`、`ReviewCategory`、`SiteConfig`、`TocHeading` |
| `markdown.ts` | 解析内核 | 基于 `yaml` 的 Obsidian 兼容 Frontmatter 解析、阅读时长估算与摘要生成（仅构建期与测试加载） |
| `headings.ts` | 目录锚点内核 | 零依赖的标题 Slug 生成、去重器与目录提取工具（供前端与构建期共用） |
