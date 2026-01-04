// Preconfigured storage helpers for Manus WebDev templates
// Uses the Biz-provided storage proxy (Authorization: Bearer <token>)
// 开发模式支持本地文件存储

import { ENV } from './_core/env';
import fs from 'fs/promises';
import path from 'path';

type StorageConfig = { baseUrl: string; apiKey: string };

function getStorageConfig(): StorageConfig {
  const baseUrl = ENV.forgeApiUrl;
  const apiKey = ENV.forgeApiKey;

  if (!baseUrl || !apiKey) {
    throw new Error(
      "Storage proxy credentials missing: set BUILT_IN_FORGE_API_URL and BUILT_IN_FORGE_API_KEY"
    );
  }

  return { baseUrl: baseUrl.replace(/\/+$/, ""), apiKey };
}

// 开发模式：检查是否使用本地存储
function isDevMode(): boolean {
  return process.env.NODE_ENV === "development";
}

// 开发模式：本地存储目录
function getLocalUploadDir(): string {
  return path.resolve(process.cwd(), "uploads");
}

// 开发模式：确保上传目录存在
async function ensureUploadDir(): Promise<void> {
  const dir = getLocalUploadDir();
  try {
    await fs.access(dir);
  } catch {
    await fs.mkdir(dir, { recursive: true });
  }
}

function buildUploadUrl(baseUrl: string, relKey: string): URL {
  const url = new URL("v1/storage/upload", ensureTrailingSlash(baseUrl));
  url.searchParams.set("path", normalizeKey(relKey));
  return url;
}

async function buildDownloadUrl(
  baseUrl: string,
  relKey: string,
  apiKey: string
): Promise<string> {
  const downloadApiUrl = new URL(
    "v1/storage/downloadUrl",
    ensureTrailingSlash(baseUrl)
  );
  downloadApiUrl.searchParams.set("path", normalizeKey(relKey));
  const response = await fetch(downloadApiUrl, {
    method: "GET",
    headers: buildAuthHeaders(apiKey),
  });
  return (await response.json()).url;
}

function ensureTrailingSlash(value: string): string {
  return value.endsWith("/") ? value : `${value}/`;
}

function normalizeKey(relKey: string): string {
  return relKey.replace(/^\/+/, "");
}

function toFormData(
  data: Buffer | Uint8Array | string,
  contentType: string,
  fileName: string
): FormData {
  const blob =
    typeof data === "string"
      ? new Blob([data], { type: contentType })
      : new Blob([data as any], { type: contentType });
  const form = new FormData();
  form.append("file", blob, fileName || "file");
  return form;
}

function buildAuthHeaders(apiKey: string): HeadersInit {
  return { Authorization: `Bearer ${apiKey}` };
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  const key = normalizeKey(relKey);

  // 开发模式：使用本地文件存储
  if (isDevMode()) {
    await ensureUploadDir();
    const uploadDir = getLocalUploadDir();
    const localPath = path.join(uploadDir, key);

    // 确保目录存在
    const dir = path.dirname(localPath);
    await fs.mkdir(dir, { recursive: true });

    // 写入文件
    const buffer = typeof data === "string" ? Buffer.from(data) : Buffer.from(data);
    await fs.writeFile(localPath, buffer);

    // 返回本地访问 URL - 对路径中的中文进行编码
    const pathSegments = key.split('/');
    const encodedPath = pathSegments.map(segment => {
      return segment ? encodeURIComponent(segment) : segment;
    }).join('/');
    const localUrl = `http://localhost:3000/uploads/${encodedPath}`;
    console.log(`[DevStorage] File saved locally: ${localPath} -> ${localUrl}`);
    return { key, url: localUrl };
  }

  // 生产模式：使用远程存储
  const { baseUrl, apiKey } = getStorageConfig();
  const uploadUrl = buildUploadUrl(baseUrl, key);
  const formData = toFormData(data, contentType, key.split("/").pop() ?? key);
  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: buildAuthHeaders(apiKey),
    body: formData,
  });

  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new Error(
      `Storage upload failed (${response.status} ${response.statusText}): ${message}`
    );
  }
  const url = (await response.json()).url;
  return { key, url };
}

export async function storageGet(relKey: string): Promise<{ key: string; url: string; }> {
  const { baseUrl, apiKey } = getStorageConfig();
  const key = normalizeKey(relKey);
  return {
    key,
    url: await buildDownloadUrl(baseUrl, key, apiKey),
  };
}

// 创建文件夹目录
export async function storageCreateFolder(relKey: string): Promise<void> {
  const key = normalizeKey(relKey);

  if (isDevMode()) {
    await ensureUploadDir();
    const uploadDir = getLocalUploadDir();
    const folderPath = path.join(uploadDir, key);
    await fs.mkdir(folderPath, { recursive: true });
    console.log(`[DevStorage] Folder created: ${folderPath}`);
    return;
  }

  // 生产模式：创建空文件作为占位符来表示文件夹
  const markerKey = `${key}/.folder`;
  await storagePut(markerKey, Buffer.from(''), 'text/plain');
}

// 删除文件夹目录（递归）
export async function storageDeleteFolder(relKey: string): Promise<void> {
  const key = normalizeKey(relKey);

  if (isDevMode()) {
    await ensureUploadDir();
    const uploadDir = getLocalUploadDir();
    const folderPath = path.join(uploadDir, key);

    try {
      await fs.rm(folderPath, { recursive: true, force: true });
      console.log(`[DevStorage] Folder deleted: ${folderPath}`);
    } catch (error) {
      console.warn(`[DevStorage] Folder deletion failed: ${error}`);
    }
    return;
  }

  // 生产模式：需要递归删除所有文件
  // 这需要额外的 API 支持，暂时抛出错误
  throw new Error("Folder deletion not supported in production mode yet");
}

// 重命名文件夹
export async function storageRenameFolder(oldKey: string, newKey: string): Promise<void> {
  const oldKeyNormalized = normalizeKey(oldKey);
  const newKeyNormalized = normalizeKey(newKey);

  if (isDevMode()) {
    await ensureUploadDir();
    const uploadDir = getLocalUploadDir();
    const oldPath = path.join(uploadDir, oldKeyNormalized);
    const newPath = path.join(uploadDir, newKeyNormalized);

    await fs.rename(oldPath, newPath);
    console.log(`[DevStorage] Folder renamed: ${oldPath} -> ${newPath}`);
    return;
  }

  throw new Error("Folder renaming not supported in production mode yet");
}

// 移动文件
export async function storageMoveFile(oldKey: string, newKey: string): Promise<void> {
  const oldKeyNormalized = normalizeKey(oldKey);
  const newKeyNormalized = normalizeKey(newKey);

  if (isDevMode()) {
    await ensureUploadDir();
    const uploadDir = getLocalUploadDir();
    const oldPath = path.join(uploadDir, oldKeyNormalized);
    const newPath = path.join(uploadDir, newKeyNormalized);

    // 确保目标目录存在
    const newDir = path.dirname(newPath);
    await fs.mkdir(newDir, { recursive: true });

    await fs.rename(oldPath, newPath);
    console.log(`[DevStorage] File moved: ${oldPath} -> ${newPath}`);
    return;
  }

  throw new Error("File moving not supported in production mode yet");
}

// 删除单个文件
export async function storageDeleteFile(relKey: string): Promise<void> {
  const key = normalizeKey(relKey);

  if (isDevMode()) {
    await ensureUploadDir();
    const uploadDir = getLocalUploadDir();
    const filePath = path.join(uploadDir, key);

    try {
      await fs.unlink(filePath);
      console.log(`[DevStorage] File deleted: ${filePath}`);
    } catch (error) {
      // 文件可能不存在，忽略错误
      console.warn(`[DevStorage] File deletion warning: ${error}`);
    }
    return;
  }

  throw new Error("File deletion not supported in production mode yet");
}

// 递归删除文件夹中的所有文件
export async function storageDeleteFolderRecursive(relKey: string): Promise<void> {
  const key = normalizeKey(relKey);

  if (isDevMode()) {
    await ensureUploadDir();
    const uploadDir = getLocalUploadDir();
    const folderPath = path.join(uploadDir, key);

    try {
      const entries = await fs.readdir(folderPath, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(folderPath, entry.name);
        if (entry.isDirectory()) {
          await storageDeleteFolderRecursive(path.join(key, entry.name));
        } else {
          await fs.unlink(fullPath);
        }
      }

      await fs.rmdir(folderPath);
      console.log(`[DevStorage] Folder recursively deleted: ${folderPath}`);
    } catch (error) {
      // 文件夹可能不存在，忽略错误
      console.warn(`[DevStorage] Folder recursive deletion warning: ${error}`);
    }
    return;
  }

  throw new Error("Recursive folder deletion not supported in production mode yet");
}
