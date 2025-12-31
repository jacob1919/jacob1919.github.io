# 项目记忆中枢

## 核心原则

**本项目的所有功能、架构、写法更新，必须在工作结束后同步更新相关目录的子文档。**

这不是建议，这是铁律。代码会过时，文档不会。

## 文档结构

```
PROJECT_MEMORY.md           (本文件) - 项目总览与索引
├── client/MEMORY.md        - 前端架构与文件清单
├── server/MEMORY.md        - 后端架构与文件清单
├── shared/MEMORY.md        - 共享类型与常量
└── drizzle/MEMORY.md       - 数据库层
```

## 工作流

1. **修改任何文件前**：先阅读该文件的头部注释（input/output/pos）
2. **修改后**：立即更新该文件的头部注释
3. **修改后**：立即更新所属文件夹的 MEMORY.md
4. **涉及架构变更**：同时更新根目录 PROJECT_MEMORY.md

## 技术栈速览

- **前端**: React + Vite + TypeScript + Wouter路由
- **后端**: Hono + tRPC + TypeScript
- **数据库**: SQLite + Drizzle ORM
- **认证**: OAuth (GitHub)
- **UI**: shadcn/ui + TailwindCSS
- **部署**: Vercel (前端) + 负载均衡

## 关键决策记录

| 日期 | 决策 | 原因 |
|------|------|------|
| - | - | - |

## 踩过的坑

| 日期 | 问题 | 解决方案 |
|------|------|----------|
| - | - | - |

---

**一旦项目有任何变化，请更新我！**
