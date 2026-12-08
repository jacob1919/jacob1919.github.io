# RETRO // LOG

纯静态、配置驱动的本地 Markdown 个人博客，零后端依赖，托管于 GitHub Pages。

## 目录结构

```text
content/
├── site.json          # 站点标题、署名、主题配色、字体、分类与联系方式
├── status.json        # 状态机迁移日志（追加一条对象即触发一次状态迁移）
├── posts/             # 博客文章 (*.md)
└── reviews/           # 精神世界记录 (*.md)
client/public/
├── favicon.svg        # 站点图标
├── fonts/             # 本地字体分片（内置 HackWenKaiMono-v2 WOFF2 分片）
└── media/             # 可选：文章插图，Markdown 中用 ![说明](/media/xxx.png) 引用
```

---

## 自由扩展：无需改代码，全部在 `content/site.json` 配置

### 1. 替换字体（三种方式）

- **内置预设一键切换**：修改 `theme.fonts.preset`：
  - `"hack-wenkai"`（当前默认：本地分片的霞鹜文楷 + Hack Nerd Font 混合字体 `HackWenKaiMono-v2`）
  - `"maple-mono"`（内置 Maple Mono + 无衬线中文回退）
  - `"editorial-sans"`（现代无衬线正文 + Maple Mono 代码）
  - `"editorial-serif"`（书卷衬线正文 + Maple Mono 代码）
  - `"system-mono"`（纯系统等宽，零额外字体体积）
- **使用在线字体（Google Fonts / CDN）**：
  ```json
  "theme": {
    "fonts": {
      "stylesheets": [
        "https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap"
      ],
      "body": "\"Inter\", \"PingFang SC\", sans-serif",
      "heading": "\"Inter\", \"PingFang SC\", sans-serif",
      "mono": "\"Maple Mono\", monospace"
    }
  }
  ```
- **使用本地自定义字体文件**（如霞鹜文楷、JetBrains Mono）：把 `.woff2` 或 `.ttf` 放进 `client/public/fonts/`，在 `site.json` 中声明即可（自动适配根路径与子路径）：
  ```json
  "theme": {
    "fonts": {
      "faces": [
        { "family": "LXGW WenKai", "src": "/fonts/LXGWWenKai.woff2" }
      ],
      "body": "\"LXGW WenKai\", sans-serif",
      "heading": "\"LXGW WenKai\", sans-serif"
    }
  }
  ```

### 2. 切换主题配色与阅读宽度

- 内置三套配色预设（`theme.preset`）：`"phosphor"`（默认暗绿终端）、`"amber"`（复古琥珀终端）、`"paper"`（浅色纸面阅读）。
- 支持通过 `theme.colors` 单独覆盖任意色值（`bgBase` / `bgSurface` / `textBody` / `accentPrimary` / `accentWarm` / `border` 等），通过 `theme.readingWidth`（默认 `"72ch"`）和 `theme.fontSize`（默认 `"1rem"`）调整正文排版。

### 3. 扩展「精神世界」分类与联系方式

- 不配置 `categories` 时默认使用 `books / movies / music / games`；如需新增分类（如播客 `podcasts`、论文 `papers`），直接在 `site.json` 添加 `categories` 数组即可全局生效（可用图标：`book` `film` `music` `gamepad` `headphones` `code` `compass` `camera` `feather` `cpu` `globe` `coffee` `bookmark` `sparkles`）。
- `contact` 支持 `email`、`github`、`twitter`、`website`、`note` 及自定义外链数组 `links: [{ "label": "豆瓣", "url": "https://..." }]`。

### 4. 状态机迁移日志（`content/status.json`）

每次更新状态，只需在 `content/status.json` 末尾追加一条增量对象（只写发生变化的字段，未写字段自动继承上一状态）：

```json
{
  "date": "2026-12-20",
  "trigger": "finish-book",
  "note": "读完 DDIA，转入下一本",
  "reading": "《SICP》"
}
```

首页四格状态条会自动显示最新状态 `S_n`；点击任意卡片或导航栏「状态」可进入 `/status` 查看完整 SVG 状态迁移图、Diff 对比、自动回放与分维度轨迹。

---

## 文章与测评 Frontmatter（兼容 Obsidian Properties）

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
```

> `published: false` 的草稿仅在本地 `pnpm dev` 中可见（带 `DRAFT` 标记），生产构建自动剔除。

---

## 本地开发与部署

```bash
pnpm install
pnpm dev      # 本地实时预览（修改 content/ 自动热重载）
pnpm check    # TypeScript 类型检查
pnpm test     # 单元测试
pnpm build    # 构建纯静态产物至 dist/public
```

- **免费根地址 (`https://<用户名>.github.io/`)**：将仓库命名为 `<用户名>.github.io`，[.github/workflows/deploy.yml](.github/workflows/deploy.yml) 会自动使用 `VITE_BASE=/` 构建发布。
- **自定义域名**：在 `client/public/CNAME` 写入域名并配置 DNS，工作流同样自动切为根路径 `/`。
