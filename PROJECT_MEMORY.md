# 项目记忆中枢

## 核心原则

**本项目的所有功能、架构、写法更新，必须在工作结束后同步更新相关目录的子文档。**

## 文档结构

```text
PROJECT_MEMORY.md           (本文件) - 项目总览与索引
├── README.md               - 写作指南与 GitHub Pages 部署说明
├── client/MEMORY.md        - 前端架构与文件清单
└── shared/MEMORY.md        - 共享类型与 Markdown/YAML 解析内核
```

## 技术栈速览

- **内容层**: 纯本地 Markdown + YAML Frontmatter (`content/posts/*.md`, `content/reviews/*.md`, `content/site.json`)
- **构建引擎**: Vite 7 虚拟模块插件 (`virtual:blog-content`)，开发期实时热重载、生产构建自动过滤未发布草稿并生成 GitHub Pages SPA `404.html` 与 `.nojekyll`
- **前端**: React 19 + TypeScript + Wouter 路由 + Tailwind CSS 4 (`Maple Mono` 字体) + `PrismLight` 按需代码高亮
- **部署**: 纯静态托管（GitHub Pages + GitHub Actions 自动部署），零后端、零数据库

## 关键决策记录

| 日期 | 决策 | 原因 |
|------|------|------|
| 2026-10-21 | 移除 MySQL + R2/OneDrive/OSS，收敛为本地 Markdown | 消除日常写作的运维阻力与重型依赖 |
| 2026-10-21 | 视觉升级为「精致化复古磷光终端风」 | 护眼暖炭黑底色与克制磷光绿，适合长文阅读 |
| 2026-12-07 | 彻底移除后端 Express/tRPC 与 `/studio` 写作台，精简界面冗余文案 | 回归「保存、展示思想」的纯静态博客本质，零安全隐患，适配 GitHub Pages 一键发布 |
