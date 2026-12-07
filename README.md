# RETRO // LOG

纯静态、本地 Markdown 驱动的个人博客，托管于 GitHub Pages。

## 内容目录

```text
content/
├── site.json          # 站点标题、署名、状态栏与联系方式
├── posts/             # 博客文章 (*.md)
└── reviews/           # 精神世界：文字 / 影像 / 音乐 / 游戏 (*.md)
```

图片静态资源放入 `client/public/media/` 后，可在 Markdown 中直接以 `![说明](/media/xxx.png)` 引用（部署到 GitHub Pages 子路径时会自动处理前缀）。

### 文章 Frontmatter（兼容 Obsidian Properties）

```markdown
---
title: "文章标题"
slug: "custom-post-slug"
date: 2026-10-21
tags:
  - Architecture
  - Notes
excerpt: "可选摘要，留空自动截取正文前 140 字。"
published: true
---

正文内容...
```

> 将 `published` 设为 `false` 时，本地 `pnpm dev` 可预览（带 `DRAFT` 标记），`pnpm build` 生产构建会自动剔除，不会打包进线上站点。

### 测评 Frontmatter

```markdown
---
title: "Disco Elysium（极乐迪斯科）"
slug: "disco-elysium"
category: "games"        # books | movies | music | games
rating: 10               # 0 - 10
year: 2019
creator: "ZA/UM"
date: 2026-10-18
tags:
  - CRPG
  - 叙事
published: true
---

测评正文...
```

## 本地开发与构建

```bash
pnpm install
pnpm dev      # 本地预览（修改 content/ 实时刷新）
pnpm check    # TypeScript 类型检查
pnpm test     # 单元测试
pnpm build    # 构建纯静态产物至 dist/public
pnpm preview  # 本地预览生产构建结果
```

## 部署到 GitHub Pages

仓库已内置 [.github/workflows/deploy.yml](.github/workflows/deploy.yml)：

1. 将代码推送至 GitHub 仓库的 `main` 或 `master` 分支；
2. 在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**；
3. 工作流会自动运行类型检查、测试、根据仓库名/自定义域名（`client/public/CNAME`）设置 `VITE_BASE`，并构建发布 `dist/public`（自动包含 `404.html` SPA 路由回退与 `.nojekyll`）。
