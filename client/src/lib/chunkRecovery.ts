/**
 * INPUT: react
 * OUTPUT: 静态部署更新后的失效分包自动检测与强制清缓存恢复工具
 * POS: 解决 GitHub Pages (max-age=600) 缓存旧 index.html 导致动态 import 404 的容错层
 */

import { lazy, type ComponentType } from "react";

const RELOAD_GUARD_KEY = "__chunk_reload_at__";
const RELOAD_COOLDOWN_MS = 15_000;

export function isChunkLoadError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? `${error.name}: ${error.message}`
      : String(error ?? "");
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk/i.test(
    message
  );
}

export function reloadWithFreshHtml(): void {
  const baseUrl = new URL(
    import.meta.env.BASE_URL || "/",
    window.location.origin
  ).toString();

  // Fetch index with cache: "reload" so the browser replaces its stale max-age=600 HTML cache entry
  fetch(baseUrl, { cache: "reload" })
    .catch(() => {})
    .finally(() => {
      window.location.reload();
    });
}

export function tryRecoverChunkError(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || "0");
    if (Date.now() - last < RELOAD_COOLDOWN_MS) {
      return false;
    }
    sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
  } catch {
    // sessionStorage unavailable; still attempt reload once
  }
  reloadWithFreshHtml();
  return true;
}

export function lazyWithReload<T extends ComponentType<unknown>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(() =>
    factory().catch(err => {
      if (isChunkLoadError(err) && tryRecoverChunkError()) {
        return new Promise<{ default: T }>(() => {});
      }
      throw err;
    })
  );
}
