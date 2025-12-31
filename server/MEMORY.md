# Server 后端层

## 架构概览

Hono API服务器 + tRPC + SQLite/Drizzle，模块化核心能力。

## 目录结构

```
server/
├── _core/       - 核心功能模块（认证/LLM/存储等）
│   ├── types/   - TypeScript 类型定义
├── index.ts     - Vite开发服务器入口
├── routers.ts   - tRPC路由汇总
├── db.ts        - 数据库连接
├── storage.ts   - 文件存储抽象
└── onedrive.ts  - OneDrive集成
```

## 文件清单

### 入口与配置
| 文件 | 地位 | 功能 |
|------|------|------|
| index.ts | 开发服务器 | Vite HMR + 代理配置 |
| routers.ts | 路由中心 | 汇总所有tRPC路由 |
| db.ts | 数据库 | Drizzle客户端连接 |
| storage.ts | 存储抽象 | 文件上传接口 |
| onedrive.ts | OneDrive | 云存储集成 |

### _core (核心功能模块)
| 文件 | 地位 | 功能 |
|------|------|------|
| index.ts | 模块入口 | 导出核心功能 |
| trpc.ts | tRPC初始化 | tRPC实例配置 |
| context.ts | 上下文 | 请求上下文创建 |
| env.ts | 环境变量 | 环境配置验证 |
| oauth.ts | OAuth认证 | GitHub OAuth流程 |
| cookies.ts | Cookie管理 | Cookie读写 |
| sdk.ts | SDK导出 | 前端可用SDK |
| systemRouter.ts | 系统路由 | 健康检查等 |
| vite.ts | Vite集成 | 开发时代理 |
| dataApi.ts | 数据API | 通用数据操作 |
| llm.ts | LLM集成 | AI模型调用 |
| imageGeneration.ts | 图像生成 | AI图片生成 |
| voiceTranscription.ts | 语音转文字 | 音频转录 |
| map.ts | 地图服务 | 地图相关API |
| notification.ts | 通知系统 | 消息推送 |

### _core/types (类型定义)
| 文件 | 地位 | 功能 |
|------|------|------|
| cookie.d.ts | Cookie类型 | Cookie类型扩展 |
| manusTypes.ts | Manus类型 | Manus工具类型 |

### 测试
| 文件 | 地位 | 功能 |
|------|------|------|
| auth.logout.test.ts | 登出测试 | 认证测试用例 |

---

**一旦 server/ 有任何变化，请更新我！**
