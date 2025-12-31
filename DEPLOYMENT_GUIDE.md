# 8-Bit Retro Tech Blog - 部署指南

## 项目概述

这是一个采用 8-bit 像素艺术风格的个人博客网站，具有以下特性：

- **设计风格**：绿屏复古主题，完整的像素化字体和扫描线效果
- **响应式设计**：完美适配手机、平板和桌面端
- **动态文章路由**：支持点击文章卡片跳转到完整的文章详情页面
- **完整的文章系统**：包含 6 篇示例文章，每篇都有完整的内容、元数据和标签
- **现代技术栈**：React 19 + Next.js + Tailwind CSS 4 + Lucide React

## 项目结构

```
retro-8bit-blog/
├── client/
│   ├── public/
│   │   └── images/          # 静态图片资源
│   │       ├── hero-bg.png
│   │       ├── pattern-grid.png
│   │       ├── pixel-logo.png
│   │       └── article-placeholder.png
│   ├── src/
│   │   ├── components/      # 可复用组件
│   │   │   ├── Navigation.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── BlogCard.tsx
│   │   │   └── Footer.tsx
│   │   ├── pages/          # 页面组件
│   │   │   ├── Home.tsx
│   │   │   ├── ArticleDetail.tsx
│   │   │   └── NotFound.tsx
│   │   ├── lib/            # 工具函数和数据
│   │   │   └── articles.ts  # 文章数据和辅助函数
│   │   ├── contexts/       # React Context
│   │   ├── App.tsx         # 主应用和路由配置
│   │   ├── index.css       # 全局样式和 Tailwind 配置
│   │   └── main.tsx        # 应用入口
│   └── index.html          # HTML 模板
├── package.json
└── README.md
```

## 核心功能

### 1. 动态文章路由

- **路由配置**：`/blog/:id` 动态路由
- **文章数据**：存储在 `client/src/lib/articles.ts` 中
- **导航**：支持返回、上一篇、下一篇导航

### 2. 文章详情页面

- **完整内容**：显示文章的完整内容，支持 Markdown 格式
- **元数据**：显示作者、发布日期、阅读时间
- **标签系统**：可点击的标签，支持按标签过滤
- **侧边栏**：文章信息卡片和分享功能

### 3. 响应式设计

- **移动端**：优化的移动布局
- **平板端**：中等屏幕适配
- **桌面端**：完整的宽屏体验

## 本地开发

### 前置要求

- Node.js 18+
- pnpm 或 npm

### 安装依赖

```bash
cd retro-8bit-blog
pnpm install
```

### 启动开发服务器

```bash
pnpm dev
```

访问 `http://localhost:3000` 查看网站。

### 构建生产版本

```bash
pnpm build
```

## 部署方式

### 方式一：Manus 内置托管（推荐）

1. 在 Manus 管理界面中点击项目卡片
2. 点击 **Preview** 按钮查看实时预览
3. 完成所有测试后，点击右上角 **Publish** 按钮
4. 系统会自动生成 `xxx.manus.space` 域名
5. 在 **Settings → Domains** 中可以购买或绑定自定义域名

**优势：**
- 自动 HTTPS 和 CDN 加速
- 一键部署，无需配置
- 自动备份和版本控制

### 方式二：部署到 Vercel

1. **将项目推送到 GitHub**

```bash
git init
git add .
git commit -m "Initial commit: 8-bit retro blog"
git remote add origin <your-github-repo-url>
git push -u origin main
```

2. **在 Vercel 上部署**
   - 访问 [vercel.com](https://vercel.com)
   - 点击 **New Project**
   - 选择您的 GitHub 仓库
   - 保持默认设置，点击 **Deploy**

3. **自定义域名**
   - 在 Vercel 项目设置中添加自定义域名
   - 按照说明更新 DNS 记录

### 方式三：部署到 Netlify

1. **将项目推送到 GitHub**（同上）

2. **在 Netlify 上部署**
   - 访问 [netlify.com](https://netlify.com)
   - 点击 **Add new site**
   - 选择 **Import an existing project**
   - 选择您的 GitHub 仓库
   - 保持默认设置，点击 **Deploy site**

3. **自定义域名**
   - 在 Netlify 项目设置中添加自定义域名

### 方式四：自托管（Docker）

1. **创建 Dockerfile**

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .

RUN pnpm build

EXPOSE 3000

CMD ["pnpm", "start"]
```

2. **构建和运行**

```bash
docker build -t retro-8bit-blog .
docker run -p 3000:3000 retro-8bit-blog
```

## 文章管理

### 添加新文章

编辑 `client/src/lib/articles.ts` 文件，在 `articles` 数组中添加新文章对象：

```typescript
{
  id: "7",
  title: "YOUR ARTICLE TITLE",
  excerpt: "Brief description of the article",
  content: `
    Full article content here...
    Supports markdown-like formatting
  `,
  date: "2024-01-20",
  tags: ["tag1", "tag2"],
  image: "/images/article-placeholder.png",
  author: "Your Name",
  readTime: 5,
}
```

### 修改现有文章

直接编辑 `articles.ts` 文件中对应的文章对象，保存后网站会自动更新。

### 添加文章图片

1. 将图片放在 `client/public/images/` 目录
2. 在文章对象中更新 `image` 字段指向新图片

## 自定义设计

### 修改颜色方案

编辑 `client/src/index.css` 中的 CSS 变量：

```css
:root {
  --retro-dark: #0a0e27;
  --retro-green: #00ff00;
  --retro-green-light: #00cc00;
  --retro-cyan: #00ffff;
}
```

### 修改字体

编辑 `client/index.html` 中的 Google Fonts 链接，或在 `index.css` 中修改字体定义。

### 调整布局

- 导航栏：`client/src/components/Navigation.tsx`
- 英雄部分：`client/src/components/Hero.tsx`
- 文章卡片：`client/src/components/BlogCard.tsx`
- 页脚：`client/src/components/Footer.tsx`

## 性能优化

1. **图片优化**：使用 WebP 格式和适当的尺寸
2. **代码分割**：路由级别的代码分割已自动配置
3. **缓存**：静态资源使用长期缓存
4. **CDN**：使用 Manus 或 Vercel/Netlify 的 CDN

## 故障排除

### 网站无法加载

- 检查 Node.js 版本是否为 18+
- 清除 `node_modules` 和 `.next` 目录，重新安装依赖
- 检查是否有 TypeScript 错误：`pnpm check`

### 文章不显示

- 确认文章 ID 格式正确
- 检查 `articles.ts` 文件中的数据格式
- 验证图片路径是否正确

### 样式问题

- 清除浏览器缓存
- 检查 Tailwind CSS 配置
- 验证 `index.css` 中的 CSS 变量定义

## 后续改进建议

1. **搜索功能**：添加全文搜索，帮助用户快速找到文章
2. **评论系统**：集成 Disqus 或自建评论系统
3. **分类页面**：创建 `/tags` 页面显示所有标签和相关文章
4. **RSS Feed**：生成 RSS 源供订阅
5. **分析集成**：集成 Google Analytics 或其他分析工具
6. **暗色主题切换**：添加主题切换功能
7. **文章搜索**：实现客户端搜索功能

## 许可证

MIT

## 支持

如有任何问题或需要帮助，请联系项目维护者。

---

**最后更新**：2024年12月28日
**项目版本**：1.0.0
