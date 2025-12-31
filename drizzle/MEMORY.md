# Drizzle 数据库层

## 架构概览

Drizzle ORM + SQLite迁移系统，定义数据模型与关系。

## 目录结构

```
drizzle/
├── schema.ts       - 数据表定义
├── relations.ts    - 表关系定义
├── 000x_*.sql      - 迁移脚本
├── meta/           - 迁移元数据
└── migrations/     - 自定义迁移
```

## 文件清单

### Schema
| 文件 | 地位 | 功能 |
|------|------|------|
| schema.ts | 表定义 | 所有数据表结构 |
| relations.ts | 关系定义 | 表间关联关系 |

### 迁移
| 文件 | 地位 | 功能 |
|------|------|------|
| 0000_lowly_toro.sql | 初始迁移 | 基础表结构 |
| 0001_skinny_carlie_cooper.sql | 第二次迁移 | 字段变更 |
| 0002_thankful_bullseye.sql | 第三次迁移 | 索引/约束 |

### Meta
| 文件 | 地位 | 功能 |
|------|------|------|
| meta/_journal.json | 迁移日志 | 迁移历史记录 |
| meta/000x_snapshot.json | 快照 | 迁移前状态 |

---

**一旦 drizzle/ 有任何变化，请更新我！**
