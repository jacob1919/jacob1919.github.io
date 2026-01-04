// OneDrive Storage Integration
// 使用 Microsoft Graph API 与 OneDrive 进行文件操作

import { ClientSecretCredential } from '@azure/identity';
import { Client } from '@microsoft/microsoft-graph-client';

// ==================== 类型定义 ====================

export interface OneDriveConfig {
  clientId: string;
  clientSecret: string;
  tenantId: string;
  driveId?: string; // 可选：特定驱动器 ID
}

export interface OneDriveFile {
  id: string;
  name: string;
  size: number;
  webUrl: string;
  downloadUrl?: string;
  parentReference?: {
    id?: string;
    path?: string;
  };
}

export interface OneDriveFolder {
  id: string;
  name: string;
  parentReference?: {
    id?: string;
    path?: string;
  };
}

// ==================== OneDrive 客户端 ====================

class OneDriveClient {
  private client: Client;
  private driveId: string | undefined;

  constructor(config: OneDriveConfig) {
    // 创建 Azure 凭据
    const credential = new ClientSecretCredential(
      config.tenantId,
      config.clientId,
      config.clientSecret
    );

    // 创建 Graph 客户端
    this.client = Client.initWithMiddleware({
      authProvider: {
        getAccessToken: async () => {
          const token = await credential.getToken('https://graph.microsoft.com/.default');
          return token.token;
        },
      },
    });

    this.driveId = config.driveId;
  }

  /**
   * 获取当前用户的驱动器
   */
  private getDriveEndpoint(): string {
    return this.driveId ? `/drives/${this.driveId}` : '/me/drive';
  }

  /**
   * 规范化路径（移除开头的斜杠）
   */
  private normalizePath(path: string): string {
    return path.replace(/^\/+/, '');
  }

  /**
   * 上传文件（小文件，< 4MB）
   */
  async uploadFile(relativePath: string, content: Buffer, mimeType: string): Promise<{ url: string; id: string }> {
    try {
      const path = this.normalizePath(relativePath);
      const filename = path.split('/').pop() || 'file';

      // 如果包含文件夹路径，需要先创建文件夹
      const folderPath = path.substring(0, path.lastIndexOf('/'));
      if (folderPath) {
        await this.ensureFolderExists(folderPath);
      }

      // 构建上传端点
      const endpoint = `${this.getDriveEndpoint()}/root:/${encodeURIComponent(path)}:/content`;

      // 上传文件
      const response = await this.client.api(endpoint).put(content);

      console.log(`[OneDrive] File uploaded: ${relativePath} -> ${response.id}`);

      return {
        url: response.webUrl || '',
        id: response.id,
      };
    } catch (error) {
      console.error(`[OneDrive] Upload failed for ${relativePath}:`, error);
      throw new Error(`Failed to upload file to OneDrive: ${error}`);
    }
  }

  /**
   * 上传大文件（使用分块上传）
   */
  async uploadLargeFile(
    relativePath: string,
    content: Buffer,
    mimeType: string,
    onProgress?: (progress: number) => void
  ): Promise<{ url: string; id: string }> {
    try {
      const path = this.normalizePath(relativePath);

      // 如果包含文件夹路径，需要先创建文件夹
      const folderPath = path.substring(0, path.lastIndexOf('/'));
      if (folderPath) {
        await this.ensureFolderExists(folderPath);
      }

      // 创建上传会话
      const endpoint = `${this.getDriveEndpoint()}/root:/${encodeURIComponent(path)}:/createUploadSession`;
      const session = await this.client.api(endpoint).post({});

      if (!session.uploadUrl) {
        throw new Error('Failed to create upload session');
      }

      // 分块上传（每块 3MB）
      const chunkSize = 3 * 1024 * 1024;
      const totalBytes = content.length;
      let uploadedBytes = 0;

      const fileBuffer = content;

      while (uploadedBytes < totalBytes) {
        const chunkEnd = Math.min(uploadedBytes + chunkSize, totalBytes);
        const chunk = fileBuffer.subarray(uploadedBytes, chunkEnd);
        const contentLength = chunkEnd - uploadedBytes;

        // 上传块
        const chunkResponse = await fetch(session.uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Length': contentLength.toString(),
            'Content-Range': `bytes ${uploadedBytes}-${chunkEnd - 1}/${totalBytes}`,
          },
          body: chunk.buffer as any,
        });

        if (!chunkResponse.ok) {
          throw new Error(`Chunk upload failed: ${chunkResponse.statusText}`);
        }

        uploadedBytes = chunkEnd;

        // 报告进度
        if (onProgress) {
          onProgress((uploadedBytes / totalBytes) * 100);
        }
      }

      // 获取最终文件信息
      const response = await fetch(session.uploadUrl, { method: 'GET' });
      const file = await response.json();

      console.log(`[OneDrive] Large file uploaded: ${relativePath} -> ${file.id}`);

      return {
        url: file.webUrl || '',
        id: file.id,
      };
    } catch (error) {
      console.error(`[OneDrive] Large upload failed for ${relativePath}:`, error);
      throw new Error(`Failed to upload large file to OneDrive: ${error}`);
    }
  }

  /**
   * 下载文件
   */
  async downloadFile(relativePath: string): Promise<Buffer> {
    try {
      const path = this.normalizePath(relativePath);
      const endpoint = `${this.getDriveEndpoint()}/root:/${encodeURIComponent(path)}/content`;

      // 获取下载 URL
      const fileMeta = await this.client.api(`${this.getDriveEndpoint()}/root:/${encodeURIComponent(path)}`).get();
      const downloadUrl = fileMeta['@microsoft.graph.downloadUrl'];

      if (!downloadUrl) {
        throw new Error('No download URL available');
      }

      // 使用 fetch 下载文件
      const response = await fetch(downloadUrl);
      if (!response.ok) {
        throw new Error(`Download failed: ${response.statusText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      console.log(`[OneDrive] File downloaded: ${relativePath}`);

      return buffer;
    } catch (error) {
      console.error(`[OneDrive] Download failed for ${relativePath}:`, error);
      throw new Error(`Failed to download file from OneDrive: ${error}`);
    }
  }

  /**
   * 删除文件
   */
  async deleteFile(relativePath: string): Promise<void> {
    try {
      const path = this.normalizePath(relativePath);
      const endpoint = `${this.getDriveEndpoint()}/root:/${encodeURIComponent(path)}`;

      await this.client.api(endpoint).delete();

      console.log(`[OneDrive] File deleted: ${relativePath}`);
    } catch (error) {
      console.error(`[OneDrive] Delete failed for ${relativePath}:`, error);
      throw new Error(`Failed to delete file from OneDrive: ${error}`);
    }
  }

  /**
   * 移动文件
   */
  async moveFile(oldPath: string, newPath: string): Promise<void> {
    try {
      const oldNormalized = this.normalizePath(oldPath);
      const newNormalized = this.normalizePath(newPath);

      // 确保目标文件夹存在
      const newFolderPath = newNormalized.substring(0, newNormalized.lastIndexOf('/'));
      if (newFolderPath) {
        await this.ensureFolderExists(newFolderPath);
      }

      const endpoint = `${this.getDriveEndpoint()}/root:/${encodeURIComponent(oldNormalized)}`;
      const filename = newNormalized.split('/').pop() || 'file';

      await this.client.api(endpoint).patch({
        name: filename,
        parentReference: {
          path: `/${newFolderPath}`,
        },
      });

      console.log(`[OneDrive] File moved: ${oldPath} -> ${newPath}`);
    } catch (error) {
      console.error(`[OneDrive] Move failed for ${oldPath}:`, error);
      throw new Error(`Failed to move file in OneDrive: ${error}`);
    }
  }

  /**
   * 创建文件夹
   */
  async createFolder(relativePath: string): Promise<{ id: string; name: string }> {
    try {
      const path = this.normalizePath(relativePath);
      const folderName = path.split('/').pop() || 'folder';
      const parentPath = path.substring(0, path.lastIndexOf('/'));

      let endpoint = `${this.getDriveEndpoint()}/root/children`;
      const body: any = {
        name: folderName,
        folder: {},
      };

      if (parentPath) {
        endpoint = `${this.getDriveEndpoint()}/root:/${encodeURIComponent(parentPath)}:/children`;
      }

      const response = await this.client.api(endpoint).post(body);

      console.log(`[OneDrive] Folder created: ${relativePath} -> ${response.id}`);

      return {
        id: response.id,
        name: response.name,
      };
    } catch (error) {
      console.error(`[OneDrive] Create folder failed for ${relativePath}:`, error);
      throw new Error(`Failed to create folder in OneDrive: ${error}`);
    }
  }

  /**
   * 删除文件夹
   */
  async deleteFolder(relativePath: string): Promise<void> {
    try {
      const path = this.normalizePath(relativePath);
      const endpoint = `${this.getDriveEndpoint()}/root:/${encodeURIComponent(path)}`;

      await this.client.api(endpoint).delete();

      console.log(`[OneDrive] Folder deleted: ${relativePath}`);
    } catch (error) {
      console.error(`[OneDrive] Delete folder failed for ${relativePath}:`, error);
      throw new Error(`Failed to delete folder from OneDrive: ${error}`);
    }
  }

  /**
   * 递归删除文件夹及其内容
   */
  async deleteFolderRecursive(relativePath: string): Promise<void> {
    try {
      const path = this.normalizePath(relativePath);
      const endpoint = `${this.getDriveDrive()}/root:/${encodeURIComponent(path)}`;

      // 直接删除，OneDrive 会递归删除所有内容
      await this.client.api(endpoint).delete();

      console.log(`[OneDrive] Folder recursively deleted: ${relativePath}`);
    } catch (error) {
      console.error(`[OneDrive] Recursive delete failed for ${relativePath}:`, error);
      throw new Error(`Failed to recursively delete folder: ${error}`);
    }
  }

  /**
   * 重命名文件夹
   */
  async renameFolder(oldPath: string, newPath: string): Promise<void> {
    try {
      const oldNormalized = this.normalizePath(oldPath);
      const newNormalized = this.normalizePath(newPath);

      const endpoint = `${this.getDriveEndpoint()}/root:/${encodeURIComponent(oldNormalized)}`;
      const newName = newNormalized.split('/').pop() || 'folder';

      await this.client.api(endpoint).patch({
        name: newName,
      });

      console.log(`[OneDrive] Folder renamed: ${oldPath} -> ${newPath}`);
    } catch (error) {
      console.error(`[OneDrive] Rename failed for ${oldPath}:`, error);
      throw new Error(`Failed to rename folder in OneDrive: ${error}`);
    }
  }

  /**
   * 获取文件的下载 URL
   */
  async getFileDownloadUrl(relativePath: string): Promise<string> {
    try {
      const path = this.normalizePath(relativePath);
      const endpoint = `${this.getDriveEndpoint()}/root:/${encodeURIComponent(path)}`;

      const response = await this.client.api(endpoint).get();

      return response['@microsoft.graph.downloadUrl'] || response.webUrl || '';
    } catch (error) {
      console.error(`[OneDrive] Get download URL failed for ${relativePath}:`, error);
      throw new Error(`Failed to get download URL: ${error}`);
    }
  }

  /**
   * 确保文件夹存在（递归创建）
   */
  private async ensureFolderExists(relativePath: string): Promise<void> {
    const path = this.normalizePath(relativePath);
    const parts = path.split('/');

    for (let i = 0; i < parts.length; i++) {
      const currentPath = parts.slice(0, i + 1).join('/');

      try {
        // 尝试创建文件夹（如果已存在会忽略错误）
        await this.createFolder(currentPath);
      } catch (error: any) {
        // 如果文件夹已存在，忽略错误
        if (!error.message?.includes('already exists')) {
          throw error;
        }
      }
    }
  }

  /**
   * 修复 typo
   */
  private getDriveDrive(): string {
    return this.getDriveEndpoint();
  }
}

// ==================== 单例客户端 ====================

let onedriveClient: OneDriveClient | null = null;

function getOneDriveConfig(): OneDriveConfig {
  const clientId = process.env.ONEDRIVE_CLIENT_ID;
  const clientSecret = process.env.ONEDRIVE_CLIENT_SECRET;
  const tenantId = process.env.ONEDRIVE_TENANT_ID;
  const driveId = process.env.ONEDRIVE_DRIVE_ID;

  if (!clientId || !clientSecret || !tenantId) {
    throw new Error(
      'OneDrive credentials missing: set ONEDRIVE_CLIENT_ID, ONEDRIVE_CLIENT_SECRET, and ONEDRIVE_TENANT_ID'
    );
  }

  return {
    clientId,
    clientSecret,
    tenantId,
    driveId,
  };
}

function getClient(): OneDriveClient {
  if (!onedriveClient) {
    const config = getOneDriveConfig();
    onedriveClient = new OneDriveClient(config);
  }
  return onedriveClient;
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

  // 如果文件大于 4MB，使用大文件上传
  if (content.length > 4 * 1024 * 1024) {
    return client.uploadLargeFile(relKey, content, mimeType, onProgress);
  }

  return client.uploadFile(relKey, content, mimeType);
}

/**
 * 从 OneDrive 下载文件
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
 * 获取文件内容（Buffer）
 */
export async function storageDownloadFile(relKey: string): Promise<Buffer> {
  const client = getClient();
  return client.downloadFile(relKey);
}
