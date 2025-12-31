/**
 * OneDrive API 集成模块
 * 使用 Microsoft Graph API 上传文件到 OneDrive
 */

import { ENV } from './_core/env';

// OneDrive 配置
const ONEDRIVE_API_BASE = 'https://graph.microsoft.com/v1.0/me/drive/root';

// 开发模式检查
function isDevMode(): boolean {
  return process.env.NODE_ENV === 'development';
}

/**
 * 上传文件到 OneDrive
 * @param relativePath 相对于 OneDrive 根目录的路径
 * @param data 文件数据 (Buffer | string)
 * @param contentType MIME 类型
 * @returns 文件的访问 URL
 */
export async function onedrivePut(
  relativePath: string,
  data: Buffer | Uint8Array | string,
  contentType = 'application/octet-stream'
): Promise<{ key: string; url: string }> {
  // 开发模式：降级到本地存储
  if (isDevMode()) {
    console.log('[OneDrive] Dev mode: falling back to local storage');
    const { storagePut: localPut } = await import('./storage');
    return localPut(relativePath, data, contentType);
  }

  const accessToken = ENV.onedriveAccessToken;
  if (!accessToken) {
    throw new Error('OneDrive access token missing. Set ONEDRIVE_ACCESS_TOKEN environment variable.');
  }

  // 构建上传路径
  const path = `/blog/${relativePath}`; // 存储到 OneDrive 的 /blog 目录

  try {
    // 先创建文件夹结构
    const pathParts = path.split('/').slice(0, -1);
    let currentPath = '/blog';

    for (const folder of pathParts) {
      if (!folder) continue;

      const folderUrl = `${ONEDRIVE_API_BASE}:${currentPath}/${folder}:/children`;
      try {
        await fetch(folderUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: folder,
            folder: {},
            '@microsoft.graph.conflictBehavior': 'rename',
          }),
        });
      } catch (error) {
        // 文件夹可能已存在，忽略错误
        console.log(`[OneDrive] Folder may exist: ${currentPath}/${folder}`);
      }
      currentPath += `/${folder}`;
    }

    // 上传文件内容 (小文件，< 4MB)
    const uploadUrl = `${ONEDRIVE_API_BASE}:${path}:/content`;
    const buffer = typeof data === 'string' ? Buffer.from(data, 'utf-8') : Buffer.from(data);

    const response = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': contentType,
      },
      body: buffer,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OneDrive upload failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const result = await response.json();

    // 获取共享链接以便公开访问
    const shareUrl = `${ONEDRIVE_API_BASE}:${result.id}:/createLink`;
    const shareResponse = await fetch(shareUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'view',
        scope: 'anonymous',
      }),
    });

    if (shareResponse.ok) {
      const shareResult = await shareResponse.json();
      return {
        key: relativePath,
        url: shareResult.link.webUrl,
      };
    }

    // 如果无法创建共享链接，返回直接下载链接
    return {
      key: relativePath,
      url: result['@microsoft.graph.downloadUrl'] || result.webUrl,
    };
  } catch (error) {
    console.error('[OneDrive] Upload failed:', error);
    throw error;
  }
}

/**
 * 从 OneDrive 获取文件访问 URL
 * @param relativePath 相对路径
 * @returns 文件信息
 */
export async function onedriveGet(relativePath: string): Promise<{ key: string; url: string }> {
  // 开发模式：降级到本地存储
  if (isDevMode()) {
    const { storageGet: localGet } = await import('./storage');
    return localGet(relativePath);
  }

  const accessToken = ENV.onedriveAccessToken;
  if (!accessToken) {
    throw new Error('OneDrive access token missing');
  }

  const path = `/blog/${relativePath}`;
  const itemUrl = `${ONEDRIVE_API_BASE}:${path}:/?$select=id,name,webUrl,@microsoft.graph.downloadUrl`;

  const response = await fetch(itemUrl, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`OneDrive get failed: ${response.status} ${response.statusText}`);
  }

  const result = await response.json();
  return {
    key: relativePath,
    url: result['@microsoft.graph.downloadUrl'] || result.webUrl,
  };
}

/**
 * 从 OneDrive 删除文件
 * @param relativePath 相对路径
 */
export async function onedriveDelete(relativePath: string): Promise<void> {
  // 开发模式：使用本地存储删除
  if (isDevMode()) {
    const fs = await import('fs/promises');
    const path = await import('path');
    const filePath = path.join(process.cwd(), 'uploads', relativePath);
    await fs.unlink(filePath).catch(() => {});
    return;
  }

  const accessToken = ENV.onedriveAccessToken;
  if (!accessToken) {
    throw new Error('OneDrive access token missing');
  }

  const itemPath = `/blog/${relativePath}`;
  const deleteUrl = `${ONEDRIVE_API_BASE}:${itemPath}`;

  await fetch(deleteUrl, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });
}
