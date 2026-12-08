# Client 前端层

## 架构概览

纯静态 React 19 SPA + Wouter（支持 `BASE_URL` 子路径）+ Vite 构建期 `virtual:blog-content` 内容引擎 + 路由级懒加载与 `PrismLight` 按需语法高亮。

## 目录结构

```text
client/
├── index.html          - 入口 HTML（含 GitHub Pages SPA 路径恢复脚本）
├── public/favicon.svg  - 轻量 SVG 终端图标
└── src/
    ├── assets/fonts/   - Maple Mono 字体文件
    ├── components/     - 核心组件（Navigation, Footer, BlogCard, MarkdownRenderer, TableOfContents, SearchBox, ErrorBoundary）
    ├── lib/            - 静态内容访问层 (content.ts) 与页面标题 Hook (usePageTitle.ts)
    ├── pages/          - 路由页面（Home, Blog, ArticleDetail, Tags, Search, About, AboutCategory, AboutReviewDetail, NotFound）
    ├── App.tsx         - 路由中心、懒加载与切页自动回顶
    ├── main.tsx        - React 挂载点
    └── index.css       - 精致化复古磷光终端样式系统
```

## 核心文件清单

| 文件 | 地位 | 功能 |
|------|------|------|
| `App.tsx` | 路由中心 | Wouter 路由表、路由级 `React.lazy`、`ScrollToTop` |
| `index.css` | 设计系统 | 暖炭黑磷光终端配色、Maple Mono 字体与 Markdown 排版 |
| `lib/content.ts` | 内容引擎 | 从 `virtual:blog-content` 读取文章、测评、动态分类与配置，提供全文检索与子路径资源解析 |
| `lib/categories.ts` | 分类适配层 | 维护 Lucide 图标与强调色映射表，将 `site.json` 分类配置映射为全站统一 UI |
| `lib/chunkRecovery.ts` | 失效分包容错 | 监听 `vite:preloadError` 与动态 import 失败，强制刷新 GitHub Pages 缓存的 `index.html` |
| `lib/usePageTitle.ts` | Meta Hook | 按页面动态更新 `document.title` 与 `description` |
| `pages/Home.tsx` | 首页 | 可选紧凑状态栏 + 最新文章 + 精神世界 |
| `pages/Blog.tsx` | 文章列表 | 全部文章与标签筛选 |
| `pages/ArticleDetail.tsx` | 文章详情 | Markdown 阅读视图 + 自适应 TOC + 上下篇翻页 |
| `pages/Tags.tsx` | 标签索引 | 统一统计并展示匹配的文章与精神世界测评 |
| `pages/Search.tsx` | 全站检索 | 跨文章与测评的实时检索 |
| `pages/About.tsx` | 精神世界与联系 | 顶部联系方式区块 + 文字/影像/音乐/游戏四大分类 |
| `pages/AboutCategory.tsx` | 分类列表 | 单类测评列表（按时间/评分排序，非法分类返回 404） |
| `pages/AboutReviewDetail.tsx` | 测评详情 | 作品评分、年份、创作者、可选封面与正文阅读 |
| `pages/StatusMachine.tsx` | 状态机可视化 | SVG 有限状态自动机图、节点检查器、迁移 Diff、自动回放与分维度迁移日志 |
| `components/MarkdownRenderer.tsx` | 渲染器 | `PrismLight` 按需高亮、代码复制、响应式表格与去重标题锚点 |
| `components/TableOfContents.tsx` | 目录 | 基于 `shared/markdown.ts` 自动生成与正文一致的章节目录 |
