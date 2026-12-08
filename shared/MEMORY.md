# Shared 共享层

## 核心文件清单

| 文件 | 地位 | 功能 |
|------|------|------|
| `types.ts` | 类型中心 | 定义文章、测评、动态分类、主题/字体/联系方式配置类型 |
| `theme.ts` | 主题与扩展内核 | 内置配色预设、字体预设、默认分类与构建期 CSS Token / `@font-face` 生成器 |
| `status-machine.ts` | 状态机归约器 | 将 `content/status.json` 增量迁移事件折叠为状态节点、迁移边 Diff 与分维度轨迹 |
| `markdown.ts` | 解析内核 | 基于 `yaml` 的 Obsidian 兼容 Frontmatter 解析、阅读时长估算与摘要生成（仅构建期与测试加载） |
| `headings.ts` | 目录锚点内核 | 零依赖的标题 Slug 生成、去重器与目录提取工具（供前端与构建期共用） |
