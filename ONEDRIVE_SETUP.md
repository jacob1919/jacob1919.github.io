# OneDrive 集成配置指南 (WebDAV 方式)

无需 Azure 注册！使用 **WebDAV 协议**直接访问您的 OneDrive。

---

## 🎯 超简单 3 步配置

### 步骤 1：获取 OneDrive 应用密码

由于微软安全策略，不能直接使用登录密码，需要生成应用密码：

1. 访问 [https://account.live.com/proofs/AppPassword](https://account.live.com/proofs/AppPassword)
2. 登录您的 Microsoft 账号
3. 在 "应用密码" 部分：
   - 输入应用名称（如 `retro-blog`）
   - 点击 "新建"
4. **复制显示的密码**（只会显示一次！）

### 步骤 2：配置环境变量

在项目根目录创建 `.env` 文件：

```env
# OneDrive 配置
ONEDRIVE_USERNAME="your-email@outlook.com"
ONEDRIVE_PASSWORD="your-16-char-app-password"
```

就这么简单！只需要这两个变量。

### 步骤 3：重启项目

```bash
pnpm dev
```

---

## ✅ 验证配置

1. 访问 http://localhost:3000/documents
2. 创建或上传一个文档
3. 登录您的 OneDrive（onedrive.com）
4. 查看 "我的文件" → "Documents" 文件夹
5. 应该能看到上传的文件！

---

## 📁 文件组织结构

文件在 OneDrive 中按以下结构组织：

```
OneDrive/
└── Documents/                    # 根目录
    ├── files/                    # 用户文件
    │   └── {userId}/
    │       └── {timestamp}-{filename}.md
    └── folders/                  # 用户文件夹
        └── {userId}/
            └── {folderId}/
```

---

## 🔧 高级配置（可选）

### 自定义 WebDAV 端点

如果默认端点不工作，可以手动指定：

```env
ONEDRIVE_WEBDAV_BASE="https://your-account.files.1drv.com/"
```

### 获取 OneDrive CID（用于分享链接）

1. 登录 OneDrive
2. 打开任意文件
3. 从 URL 中复制 CID 部分

然后添加到 `.env`：

```env
ONEDRIVE_CID="your-cid-here"
```

---

## ❓ 常见问题

### Q1：提示认证失败

**A**：请检查：
- 账号邮箱是否正确（包括 @outlook.com/@hotmail.com 等后缀）
- 应用密码是否正确（不是登录密码！）
- 是否已生成应用密码

### Q2：上传的文件在哪里？

**A**：登录 [onedrive.com](https://onedrive.com)，查看 "我的文件" → "Documents" 文件夹

### Q3：WebDAV 和 API 有什么区别？

**A**：
| 特性 | WebDAV | Microsoft Graph API |
|------|--------|---------------------|
| **配置难度** | ⭐ 简单 | ⭐⭐⭐⭐ 复杂 |
| **需要 Azure** | ❌ 不需要 | ✅ 必须 |
| **功能完整性** | ✅ 足够使用 | ✅ 最完整 |
| **性能** | ✅ 良好 | ✅ 更好 |
| **适用场景** | 个人项目 | 企业应用 |

WebDAV 对个人项目来说完全够用！

### Q4：应用密码是什么？

**A**：应用密码是微软为第三方应用生成的专用密码，不同于您的登录密码。**主要好处**：
- 更安全（可以随时撤销）
- 不需要开启双因素认证
- 可以单独管理每个应用的访问权限

### Q5：可以改用登录密码吗？

**A**：**不推荐**。微软已逐步淘汰基本认证。如果您的账户启用了双因素认证，必须使用应用密码。

---

## 🔒 安全提示

1. ✅ **永远不要**将 `.env` 文件提交到 Git
2. ✅ 定期更换应用密码（[访问这里](https://account.live.com/proofs/AppPassword)）
3. ✅ 如果密码泄露，立即撤销并重新生成
4. ✅ 不要在公共电脑上保存密码

---

## 🚀 使用技巧

### 上传大文件

WebDAV 支持大文件上传，但可能需要一些时间：

```typescript
// 大文件会自动分块上传
await storagePut(largeFileKey, largeBuffer, mimeType);
```

### 批量操作

```typescript
// 创建多个文件夹
await Promise.all([
  storageCreateFolder('folder1'),
  storageCreateFolder('folder2'),
  storageCreateFolder('folder3'),
]);
```

### 监控上传进度

虽然 WebDAV 不支持实时进度报告，但可以监听日志：

```
[OneDrive WebDAV] File uploaded: files/1/test.md
```

---

## 📚 参考资源

- [OneDrive WebDAV 文档](https://support.microsoft.com/en-us/office/office-365-from-anywhere-app-passwords-8c27ad2c-7324-4c2a-8e75-54d02984ceb1)
- [生成应用密码](https://account.live.com/proofs/AppPassword)
- [WebDAV 协议规范](https://webdav.org/)

---

## 🎉 总结

**优点**：
- ✅ 配置超简单（只需 2 个变量）
- ✅ 无需 Azure 注册
- ✅ 无需 API 权限配置
- ✅ 适合个人项目

**缺点**：
- ⚠️ 功能相对基础（但对个人项目足够）
- ⚠️ 依赖账号密码（需保管好）

**推荐指数**：⭐⭐⭐⭐⭐ 个人项目首选！

---

**祝您使用愉快！** 如有问题，请查看上方 FAQ 或提交 Issue。
