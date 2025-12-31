# 📝 MD 文档管理指南

## 如何新增或删除文章

您的博客文章数据存储在 `client/src/lib/articles.ts` 文件中。所有文章都是以 JavaScript 对象的形式定义的，而不是真正的 MD 文件。

### 📂 文件位置

```
/home/ubuntu/retro-8bit-blog/client/src/lib/articles.ts
```

---

## 🆕 如何新增文章

### 步骤 1：打开文章数据文件

编辑 `client/src/lib/articles.ts` 文件。

### 步骤 2：添加新文章对象

在 `articles` 数组中添加一个新的文章对象。每篇文章需要以下字段：

```typescript
{
  id: 7,  // 唯一 ID，必须比最后一篇文章的 ID 大 1
  title: '文章标题',
  excerpt: '文章摘要（显示在列表中）',
  content: `
    # 文章标题

    ## 第一部分
    
    文章内容...
    
    ## 第二部分
    
    更多内容...
  `,
  date: '2024-12-29',  // 格式：YYYY-MM-DD
  author: '您的名字',
  category: '分类',
  tags: ['标签1', '标签2', '标签3'],
  readingTime: 5,  // 阅读时间（分钟）
  image: '',  // 图片 URL（可留空）
}
```

### 步骤 3：完整示例

```typescript
{
  id: 7,
  title: 'React 性能优化指南',
  excerpt: '深入探讨 React 应用的性能优化技巧和最佳实践。',
  content: `
    # React 性能优化指南

    ## 使用 React.memo 优化组件

    React.memo 是一个高阶组件，可以帮助您避免不必要的重新渲染...

    \`\`\`javascript
    const MyComponent = React.memo(function MyComponent(props) {
      return <div>{props.value}</div>;
    });
    \`\`\`

    ## 使用 useCallback 缓存函数

    useCallback 可以帮助您缓存函数引用，避免子组件不必要的重新渲染...
  `,
  date: '2024-12-29',
  author: '技术博主',
  category: 'React',
  tags: ['React', 'Performance', 'JavaScript'],
  readingTime: 8,
  image: '',
}
```

### 步骤 4：保存文件

修改完成后，保存文件。网站会自动重新加载并显示新文章。

---

## 🗑️ 如何删除文章

### 步骤 1：打开文章数据文件

编辑 `client/src/lib/articles.ts` 文件。

### 步骤 2：找到要删除的文章

在 `articles` 数组中找到要删除的文章对象。

### 步骤 3：删除文章对象

删除整个文章对象（包括所有字段）。

**删除前：**
```typescript
{
  id: 3,
  title: '要删除的文章',
  // ... 其他字段
},
{
  id: 4,
  title: '下一篇文章',
  // ... 其他字段
}
```

**删除后：**
```typescript
{
  id: 4,
  title: '下一篇文章',
  // ... 其他字段
}
```

### 步骤 4：保存文件

修改完成后，保存文件。网站会自动重新加载，删除的文章将不再显示。

---

## 📝 Markdown 内容支持

`content` 字段支持完整的 Markdown 语法，包括：

### 标题
```markdown
# 一级标题
## 二级标题
### 三级标题
```

### 列表
```markdown
- 项目 1
- 项目 2
- 项目 3

1. 有序项目 1
2. 有序项目 2
3. 有序项目 3
```

### 代码块
```markdown
\`\`\`javascript
const hello = () => {
  console.log('Hello, World!');
};
\`\`\`

\`\`\`python
def hello():
    print("Hello, World!")
\`\`\`
```

### 引用
```markdown
> 这是一个引用
> 可以有多行
```

### 链接和图片
```markdown
[链接文本](https://example.com)
![图片描述](https://example.com/image.jpg)
```

### 表格
```markdown
| 列 1 | 列 2 | 列 3 |
|------|------|------|
| 数据 | 数据 | 数据 |
| 数据 | 数据 | 数据 |
```

---

## 🔍 文章字段说明

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| `id` | number | 文章唯一标识符 | `1`, `2`, `3` |
| `title` | string | 文章标题 | `'React 性能优化'` |
| `excerpt` | string | 文章摘要（显示在列表中） | `'深入探讨性能优化...'` |
| `content` | string | 完整文章内容（Markdown 格式） | 见上方示例 |
| `date` | string | 发布日期（YYYY-MM-DD 格式） | `'2024-12-29'` |
| `author` | string | 文章作者 | `'技术博主'` |
| `category` | string | 文章分类 | `'React'`, `'JavaScript'` |
| `tags` | string[] | 文章标签数组 | `['React', 'Performance']` |
| `readingTime` | number | 阅读时间（分钟） | `5`, `10`, `15` |
| `image` | string | 文章封面图片 URL（可留空） | `''` 或 `'https://...'` |

---

## ⚠️ 注意事项

1. **ID 必须唯一**：每篇文章的 `id` 必须是唯一的，不能重复。
2. **日期格式**：日期必须使用 `YYYY-MM-DD` 格式。
3. **Markdown 转义**：在 JavaScript 字符串中，反引号需要转义为 `\`\`\``。
4. **自动重新加载**：修改文件后，网站会自动检测变化并重新加载。
5. **备份重要文章**：删除前建议备份文章内容。

---

## 🚀 快速参考

### 新增文章的最少字段
```typescript
{
  id: 8,
  title: '新文章',
  excerpt: '摘要',
  content: '# 标题\n\n内容',
  date: '2024-12-29',
  author: '作者',
  category: '分类',
  tags: ['标签'],
  readingTime: 5,
  image: '',
}
```

### 删除文章
1. 在 `articles` 数组中找到对应的文章对象
2. 删除整个对象
3. 保存文件

---

## 💡 建议

- 定期备份 `articles.ts` 文件
- 在编辑器中使用代码格式化工具（如 Prettier）保持代码整洁
- 使用有意义的标签便于用户分类浏览
- 保持摘要简洁，通常 50-100 个字符最佳

---

## 🆘 常见问题

**Q: 新增文章后没有显示？**
A: 检查 `id` 是否唯一，`date` 格式是否正确，文件是否保存。

**Q: 文章内容显示不正确？**
A: 检查 Markdown 语法是否正确，特别是代码块的反引号转义。

**Q: 如何更改文章顺序？**
A: 在 `articles` 数组中调整对象的顺序即可。

---

祝您使用愉快！如有问题，请联系技术支持。
