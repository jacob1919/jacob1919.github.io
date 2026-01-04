# OneDrive 集成配置指南

本指南将帮助您配置 OneDrive 存储集成，使项目能够使用 Microsoft OneDrive 作为文件存储后端。

## 📋 前置要求

- Microsoft Azure 账户（可以使用免费账户）
- OneDrive 账户（与 Azure 账户关联）

## 🔧 步骤 1：创建 Azure AD 应用

1. **登录 Azure Portal**
   - 访问 [https://portal.azure.com](https://portal.azure.com)
   - 使用您的 Microsoft 账户登录

2. **注册新应用**
   - 在搜索栏中搜索并选择 "App registrations"
   - 点击 "New registration"
   - 填写以下信息：
     - **Name**: `retro-8bit-blog`（或您喜欢的名称）
     - **Supported account types**: 选择 "Accounts in any organizational directory and personal Microsoft accounts"（这样可以使用个人 OneDrive）
     - **Redirect URI**: 选择 "Web" 并输入 `http://localhost:3000`
   - 点击 "Register"

3. **获取应用信息**
   - 注册完成后，您会看到应用的概览页面
   - 复制以下信息（稍后需要用到）：
     - **Application (client) ID** → `ONEDRIVE_CLIENT_ID`
     - **Directory (tenant) ID** → `ONEDRIVE_TENANT_ID`

4. **创建客户端密钥**
   - 在左侧菜单中点击 "Certificates & secrets"
   - 在 "Client secrets" 部分点击 "New client secret"
   - 填写描述（如 "retro-blog-secret"）
   - 选择过期时间（建议选择 "180 days" 或更长）
   - 点击 "Add"
   - **重要**：立即复制密钥值（`ONEDRIVE_CLIENT_SECRET`），因为离开页面后无法再次查看

5. **配置 API 权限**
   - 在左侧菜单中点击 "API permissions"
   - 点击 "Add a permission"
   - 选择 "Microsoft Graph" → "Delegated permissions"
   - 搜索并添加以下权限：
     - `Files.Read`（读取文件）
     - `Files.ReadWrite`（读写文件）
     - `Files.ReadWrite.All`（访问所有文件）
   - 点击 "Add permissions"
   - **重要**：点击 "Grant admin consent for [your organization]" 按钮来授予权限

## 📝 步骤 2：配置环境变量

在项目根目录创建或编辑 `.env` 文件：

```env
# OneDrive 配置
ONEDRIVE_CLIENT_ID="您的应用程序ID"
ONEDRIVE_CLIENT_SECRET="您的客户端密钥"
ONEDRIVE_TENANT_ID="您的租户ID"

# (可选) 如果使用 SharePoint 或特定驱动器
# ONEDRIVE_DRIVE_ID="您的驱动器ID"
```

## ✅ 步骤 3：验证配置

1. **启动项目**
   ```bash
   pnpm dev
   ```

2. **测试文件上传**
   - 访问 http://localhost:3000/documents
   - 尝试上传或创建一个新文档
   - 检查您的 OneDrive 根目录，应该会看到上传的文件

3. **查看日志**
   - 成功的操作会显示类似日志：
     ```
     [OneDrive] File uploaded: files/1/test.md -> xxxxx
     [OneDrive] Folder created: folders/1
     ```

## 📁 文件组织结构

项目在 OneDrive 中按以下结构组织文件：

```
OneDrive Root/
├── files/           # 用户上传的文件
│   └── {userId}/    # 按用户 ID 分组
│       └── {fileId}-{filename}
└── folders/         # 用户创建的文件夹
    └── {userId}/
        └── {folderId}/
            └── {subfolderId}/
```

## 🔍 故障排除

### 问题 1：认证失败
**错误**：`OneDrive credentials missing`

**解决方案**：
- 确认 `.env` 文件中所有三个必需变量都已正确设置
- 重启开发服务器

### 问题 2：权限不足
**错误**：`Insufficient privileges to complete the operation`

**解决方案**：
- 返回 Azure Portal
- 确保已授予所有需要的 API 权限
- 点击 "Grant admin consent" 按钮

### 问题 3：上传失败
**错误**：`Failed to upload file to OneDrive`

**可能原因**：
- OneDrive 存储空间已满
- 网络连接问题
- 文件名包含非法字符

## 🚀 高级配置

### 使用 SharePoint 驱动器

如果要使用 SharePoint 文档库而不是个人 OneDrive：

1. 获取 SharePoint 驱动器 ID：
   ```bash
   # 通过 Graph API 查询
   GET https://graph.microsoft.com/v1.0/sites/{site-id}/drive
   ```

2. 在 `.env` 中配置：
   ```env
   ONEDRIVE_DRIVE_ID="b!-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
   ```

### 自定义文件夹结构

在 `server/db.ts` 中修改文件路径生成逻辑来自定义文件夹组织方式。

## 📚 参考资源

- [Microsoft Graph API 文档](https://learn.microsoft.com/en-us/graph/api/resources/onedrive-overview)
- [Azure AD 快速入门](https://learn.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app)
- [OneDrive API 文档](https://learn.microsoft.com/en-us/onedrive/developer/rest-api/)

## ⚠️ 安全提示

- **永远不要**将 `.env` 文件提交到 Git 仓库
- 定期轮换客户端密钥
- 使用最小权限原则（只授予必要的 API 权限）
- 考虑使用 Azure Key Vault 存储生产环境凭据

## 🆘 需要帮助？

如果遇到问题，请检查：
1. Azure AD 应用配置是否正确
2. API 权限是否已授予
3. 环境变量是否正确设置
4. 网络连接是否正常

---

**祝您使用愉快！** 🎉
