// OneDrive Storage Integration via WebDAV
// 使用 WebDAV 协议直接访问 OneDrive，无需 Azure AD

import { createClient, WebDAVClient } from 'webdav';

// ==================== 类型定义 ====================

export interface OneDriveConfig {
  username: string; // Microsoft 账号邮箱
  password: string; // 应用密码
  webdavBase?: string; // 可选：自定义 WebDAV 端点
}

// ==================== WebDAV 客户端 ====================

class OneDriveWebDAVClient {
  private client: WebDAVClient;
  private remoteBasePath: string;

  constructor(config: OneDriveConfig) {
    // OneDrive 个人版的 WebDAV 端点
    const webdavUrl = config.webdavBase || 'https://d.docs.live.net/';

    this.client = createClient(webdavUrl, {
      username: config.username,
      password: config.password,
    });

    // OneDrive 根路径
    this.remoteBasePath = '/Documents';
  }

  /**
   * 规范化路径（移除开头的斜杠）
   */
  private normalizePath(path: string): string {
    return path.replace(/^\/+/, '');
  }

  /**
   * 获取完整的远程路径
   */
  private getRemotePath(relativePath: string): string {
    const normalized = this.normalizePath(relativePath);
    return `${this.remoteBasePath}/${normalized}`;
  }

  /**
   * 上传文件
   */
  async uploadFile(relativePath: string, content: Buffer, mimeType: string): Promise<{ url: string; id: string }> {
    try {
      const remotePath = this.getRemotePath(relativePath);

      // 确保目录存在
      const directory = this.remoteBasePath + '/' + this.normalizePath(relativePath).substring(0, relativePath.lastIndexOf('/'));
      if (relativePath.includes('/')) {
        await this.ensureDirectoryExists(directory);
      }

      // 将 Buffer 转换为字符串（WebDAV 库需要）
      const contentString = content.toString('utf-8');

      // 上传文件
      await this.client.putFileContents(remotePath, contentString, {
        overwrite: true,
      });

      // 获取文件信息
      const file = await this.client.stat(remotePath);

      console.log(`[OneDrive WebDAV] File uploaded: ${relativePath}`);

      // 生成共享 URL（使用 OneDrive Web 界面）
      const filename = relativePath.split('/').pop() || 'file';
      const url = this.generateShareUrl(filename);

      return {
        url,
        id: this.generateId(file),
      };
    } catch (error) {
      console.error(`[OneDrive WebDAV] Upload failed for ${relativePath}:`, error);
      throw new Error(`Failed to upload file to OneDrive: ${error}`);
    }
  }

  /**
   * 下载文件
   */
  async downloadFile(relativePath: string): Promise<Buffer> {
    try {
      const remotePath = this.getRemotePath(relativePath);

      // 获取文件内容（返回字符串或 ArrayBuffer）
      const content = await this.client.getFileContents(remotePath, { format: 'text' });

      console.log(`[OneDrive WebDAV] File downloaded: ${relativePath}`);

      // 处理不同的返回类型
      if (typeof content === 'string') {
        return Buffer.from(content, 'utf-8');
      } else if (content instanceof ArrayBuffer) {
        return Buffer.from(content);
      } else if (Buffer.isBuffer(content)) {
        return content;
      } else {
        throw new Error(`Unsupported content type: ${typeof content}`);
      }
    } catch (error) {
      console.error(`[OneDrive WebDAV] Download failed for ${relativePath}:`, error);
      throw new Error(`Failed to download file from OneDrive: ${error}`);
    }
  }

  /**
   * 删除文件
   */
  async deleteFile(relativePath: string): Promise<void> {
    try {
      const remotePath = this.getRemotePath(relativePath);

      await this.client.deleteFile(remotePath);

      console.log(`[OneDrive WebDAV] File deleted: ${relativePath}`);
    } catch (error) {
      console.error(`[OneDrive WebDAV] Delete failed for ${relativePath}:`, error);
      throw new Error(`Failed to delete file from OneDrive: ${error}`);
    }
  }

  /**
   * 移动文件
   */
  async moveFile(oldPath: string, newPath: string): Promise<void> {
    try {
      const oldRemote = this.getRemotePath(oldPath);
      const newRemote = this.getRemotePath(newPath);

      // 确保目标目录存在
      const newDirectory = this.remoteBasePath + '/' + this.normalizePath(newPath).substring(0, newPath.lastIndexOf('/'));
      if (newPath.includes('/')) {
        await this.ensureDirectoryExists(newDirectory);
      }

      await this.client.moveFile(oldRemote, newRemote);

      console.log(`[OneDrive WebDAV] File moved: ${oldPath} -> ${newPath}`);
    } catch (error) {
      console.error(`[OneDrive WebDAV] Move failed for ${oldPath}:`, error);
      throw new Error(`Failed to move file in OneDrive: ${error}`);
    }
  }

  /**
   * 创建文件夹
   */
  async createFolder(relativePath: string): Promise<void> {
    try {
      const directory = this.remoteBasePath + '/' + this.normalizePath(relativePath);
      await this.ensureDirectoryExists(directory);

      console.log(`[OneDrive WebDAV] Folder created: ${relativePath}`);
    } catch (error) {
      console.error(`[OneDrive WebDAV] Create folder failed for ${relativePath}:`, error);
      throw new Error(`Failed to create folder in OneDrive: ${error}`);
    }
  }

  /**
   * 删除文件夹
   */
  async deleteFolder(relativePath: string): Promise<void> {
    try {
      const remotePath = this.getRemotePath(relativePath);

      // 使用 deleteFile 删除文件夹
      await this.client.deleteFile(remotePath);

      console.log(`[OneDrive WebDAV] Folder deleted: ${relativePath}`);
    } catch (error) {
      console.error(`[OneDrive WebDAV] Delete folder failed for ${relativePath}:`, error);
      throw new Error(`Failed to delete folder from OneDrive: ${error}`);
    }
  }

  /**
   * 递归删除文件夹
   */
  async deleteFolderRecursive(relativePath: string): Promise<void> {
    try {
      const remotePath = this.getRemotePath(relativePath);

      // 使用 deleteFile 删除文件夹（OneDrive 会递归删除）
      await this.client.deleteFile(remotePath);

      console.log(`[OneDrive WebDAV] Folder recursively deleted: ${relativePath}`);
    } catch (error) {
      console.error(`[OneDrive WebDAV] Recursive delete failed for ${relativePath}:`, error);
      throw new Error(`Failed to recursively delete folder: ${error}`);
    }
  }

  /**
   * 重命名文件夹
   */
  async renameFolder(oldPath: string, newPath: string): Promise<void> {
    try {
      const oldRemote = this.getRemotePath(oldPath);
      const newRemote = this.getRemotePath(newPath);

      await this.client.moveFile(oldRemote, newRemote);

      console.log(`[OneDrive WebDAV] Folder renamed: ${oldPath} -> ${newPath}`);
    } catch (error) {
      console.error(`[OneDrive WebDAV] Rename failed for ${oldPath}:`, error);
      throw new Error(`Failed to rename folder in OneDrive: ${error}`);
    }
  }

  /**
   * 获取文件的下载 URL
   */
  async getFileDownloadUrl(relativePath: string): Promise<string> {
    try {
      const remotePath = this.getRemotePath(relativePath);
      const file = await this.client.stat(remotePath);

      // 生成共享 URL
      const filename = relativePath.split('/').pop() || 'file';
      return this.generateShareUrl(filename);
    } catch (error) {
      console.error(`[OneDrive WebDAV] Get download URL failed for ${relativePath}:`, error);
      throw new Error(`Failed to get download URL: ${error}`);
    }
  }

  /**
   * 确保目录存在
   */
  private async ensureDirectoryExists(directory: string): Promise<void> {
    try {
      const exists = await this.client.exists(directory);
      if (!exists) {
        await this.client.createDirectory(directory);
      }
    } catch (error) {
      // 忽略已存在的错误
      console.debug(`[OneDrive WebDAV] Directory check: ${directory}`);
    }
  }

  /**
   * 生成文件 ID（使用文件路径的哈希）
   */
  private generateId(file: any): string {
    return Buffer.from(file.filename || file.href).toString('base64').substring(0, 16);
  }

  /**
   * 生成 OneDrive 共享 URL
   */
  private generateShareUrl(filename: string): string {
    // 返回 OneDrive Web 界面链接
    return `https://onedrive.live.com/?authkey=%s&cid=${process.env.ONEDRIVE_CID || ''}&id=${encodeURIComponent(filename)}`;
  }
}

// ==================== 单例客户端 ====================

let webdavClient: OneDriveWebDAVClient | null = null;

function getWebDAVConfig(): OneDriveConfig {
  const username = process.env.ONEDRIVE_USERNAME;
  const password = process.env.ONEDRIVE_PASSWORD;
  const webdavBase = process.env.ONEDRIVE_WEBDAV_BASE;

  if (!username || !password) {
    throw new Error(
      'OneDrive credentials missing: set ONEDRIVE_USERNAME (email) and ONEDRIVE_PASSWORD (app password)'
    );
  }

  return {
    username,
    password,
    webdavBase,
  };
}

function getClient(): OneDriveWebDAVClient {
  if (!webdavClient) {
    const config = getWebDAVConfig();
    webdavClient = new OneDriveWebDAVClient(config);
  }
  return webdavClient;
}

// ==================== 导出的 API 函数 ====================

/**
 * 上传文件到 OneDrive
 */
export async function storagePut(
  relKey: string,
  content: Buffer,
  mimeType: string,
  onProgress?: (progress: number) => void
): Promise<{ url: string; id: string }> {
  const client = getClient();
  return client.uploadFile(relKey, content, mimeType);
}

/**
 * 从 OneDrive 获取文件信息
 */
export async function storageGet(relKey: string): Promise<{ key: string; url: string }> {
  const client = getClient();

  const downloadUrl = await client.getFileDownloadUrl(relKey);

  return {
    key: relKey,
    url: downloadUrl,
  };
}

/**
 * 创建文件夹
 */
export async function storageCreateFolder(relKey: string): Promise<void> {
  const client = getClient();
  await client.createFolder(relKey);
}

/**
 * 删除文件夹
 */
export async function storageDeleteFolder(relKey: string): Promise<void> {
  const client = getClient();
  await client.deleteFolder(relKey);
}

/**
 * 重命名文件夹
 */
export async function storageRenameFolder(oldKey: string, newKey: string): Promise<void> {
  const client = getClient();
  await client.renameFolder(oldKey, newKey);
}

/**
 * 移动文件
 */
export async function storageMoveFile(oldKey: string, newKey: string): Promise<void> {
  const client = getClient();
  await client.moveFile(oldKey, newKey);
}

/**
 * 删除单个文件
 */
export async function storageDeleteFile(relKey: string): Promise<void> {
  const client = getClient();
  await client.deleteFile(relKey);
}

/**
 * 递归删除文件夹及其内容
 */
export async function storageDeleteFolderRecursive(relKey: string): Promise<void> {
  const client = getClient();
  await client.deleteFolderRecursive(relKey);
}

/**
 * 下载文件内容
 */
export async function storageDownloadFile(relKey: string): Promise<Buffer> {
  const client = getClient();
  return client.downloadFile(relKey);
}
