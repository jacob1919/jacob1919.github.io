# Client 前端层

## 架构概览

React SPA + Wouter路由 + tRPC通信，组件按功能/页面分层。

## 目录结构

```
src/
├── pages/       - 页面组件（路由级）
├── components/  - 复用组件 + shadcn/ui
├── contexts/    - 全局状态（语言/主题）
├── hooks/       - 自定义 Hooks
├── lib/         - 工具函数/tRPC配置
├── _core/       - 核心认证逻辑
├── App.tsx      - 应用入口与路由定义
└── main.tsx     - React 挂载点
```

## 文件清单

### 入口
| 文件 | 地位 | 功能 |
|------|------|------|
| App.tsx | 路由中心 | Wouter路由定义 + 全局布局 |
| main.tsx | 启动点 | React挂载 + 严格模式 |
| index.css | 全局样式 | Tailwind + 8bit复古主题 |

### Pages (页面组件)
| 文件 | 地位 | 功能 |
|------|------|------|
| Home.tsx | 首页 | Hero区域 + 博客卡片展示 |
| Blog.tsx | 博客列表 | 文章列表 + 分页 |
| ArticleDetail.tsx | 文章详情 | Markdown文章阅读 |
| ArticleEditor.tsx | 编辑器 | 在线编辑文章 |
| ArticleManager.tsx | 文章管理 | CRUD管理界面 |
| Documents.tsx | 文档管理 | 数据库文档管理 |
| Files.tsx | 文件管理 | 上传/管理文件 |
| Search.tsx | 搜索页 | 搜索结果展示 |
| Tags.tsx | 标签页 | 按标签筛选文章 |
| DbArticleDetail.tsx | DB文章详情 | 数据库文章阅读 |
| ComponentShowcase.tsx | 组件展示 | UI组件演示 |
| NotFound.tsx | 404页 | 未匹配路由 |

### Components (业务组件)
| 文件 | 地位 | 功能 |
|------|------|------|
| Navigation.tsx | 导航栏 | 顶部导航 + 用户菜单 |
| Footer.tsx | 页脚 | 版权信息 + 链接 |
| Hero.tsx | 首屏英雄区 | 大标题 + CTA |
| BlogCard.tsx | 博客卡片 | 文章预览卡片 |
| MarkdownRenderer.tsx | MD渲染器 | Markdown转HTML |
| SearchBox.tsx | 搜索框 | 实时搜索输入 |
| TableOfContents.tsx | 目录 | 文章章节导航 |
| DashboardLayout.tsx | 仪表盘布局 | 后台管理布局 |
| DashboardLayoutSkeleton.tsx | 骨架屏 | 加载占位 |
| AIChatBox.tsx | AI对话框 | AI助手界面 |
| ManusDialog.tsx | Manus弹窗 | Manus工具对话框 |
| Map.tsx | 地图组件 | 地图展示 |
| ErrorBoundary.tsx | 错误边界 | 捕获渲染错误 |
| LanguageSwitcher.tsx | 语言切换 | 中英文切换 |

### Components/ui (shadcn/ui 组件)
shadcn/ui 基础组件库（accordion, button, card, dialog等约60个）

### Contexts (全局状态)
| 文件 | 地位 | 功能 |
|------|------|------|
| LanguageContext.tsx | 语言状态 | i18n语言切换 |
| ThemeContext.tsx | 主题状态 | 暗色/亮色主题 |

### Hooks (自定义钩子)
| 文件 | 地位 | 功能 |
|------|------|------|
| useComposition.ts | 输入法 | 处理中文输入 |
| useMobile.tsx | 响应式 | 检测移动端 |
| usePersistFn.ts | 函数持久化 | 稳定引用 |

### Lib (工具库)
| 文件 | 地位 | 功能 |
|------|------|------|
| trpc.ts | tRPC客户端 | API通信层 |
| utils.ts | 通用工具 | cn()等工具函数 |
| search.ts | 搜索逻辑 | 文章搜索 |
| articles.ts | 文章逻辑 | 文章相关工具 |
| translations.ts | 翻译表 | i18n文案 |

### _core (核心逻辑)
| 文件 | 地位 | 功能 |
|------|------|------|
| hooks/useAuth.ts | 认证钩子 | 获取用户状态 |

### 常量
| 文件 | 地位 | 功能 |
|------|------|------|
| const.ts | 常量定义 | 站点配置等 |

---

**一旦 client/ 有任何变化，请更新我！**
