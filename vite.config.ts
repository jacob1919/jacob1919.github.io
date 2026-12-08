import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { defineConfig, type HtmlTagDescriptor, type Plugin } from "vite";
import { parsePostMarkdown, parseReviewMarkdown } from "./shared/markdown";
import { buildStatusMachine } from "./shared/status-machine";
import { resolveCategories, resolveThemeArtifacts } from "./shared/theme";
import type { SiteConfig, StatusEventInput } from "./shared/types";

const VIRTUAL_CONTENT_ID = "virtual:blog-content";
const RESOLVED_VIRTUAL_CONTENT_ID = "\0" + VIRTUAL_CONTENT_ID;

const ROOT_DIR = import.meta.dirname;
const CONTENT_DIR = path.resolve(ROOT_DIR, "content");
const POSTS_DIR = path.join(CONTENT_DIR, "posts");
const REVIEWS_DIR = path.join(CONTENT_DIR, "reviews");
const SITE_CONFIG_PATH = path.join(CONTENT_DIR, "site.json");
const STATUS_LOG_PATH = path.join(CONTENT_DIR, "status.json");

function loadSiteConfig(): SiteConfig {
  const fallbackSite: SiteConfig = {
    title: "RETRO // LOG",
    author: "Jacob",
  };
  if (!fs.existsSync(SITE_CONFIG_PATH)) return fallbackSite;
  try {
    return JSON.parse(fs.readFileSync(SITE_CONFIG_PATH, "utf-8")) as SiteConfig;
  } catch {
    return fallbackSite;
  }
}

function loadStatusEvents(): StatusEventInput[] {
  if (!fs.existsSync(STATUS_LOG_PATH)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(STATUS_LOG_PATH, "utf-8"));
    return Array.isArray(parsed) ? (parsed as StatusEventInput[]) : [];
  } catch {
    return [];
  }
}

function loadBlogContent(includeDrafts: boolean) {
  const site = loadSiteConfig();
  const categories = resolveCategories(site);
  const statusMachine = buildStatusMachine(loadStatusEvents(), site.status);
  const validCategoryIds = new Set(categories.map(c => c.id));
  const fallbackCategoryId = categories[0]?.id ?? "books";

  const posts = fs.existsSync(POSTS_DIR)
    ? fs
        .readdirSync(POSTS_DIR)
        .filter(f => f.endsWith(".md"))
        .map(fileName =>
          parsePostMarkdown(
            fileName,
            fs.readFileSync(path.join(POSTS_DIR, fileName), "utf-8")
          )
        )
        .filter(p => (includeDrafts ? true : p.published))
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];

  const reviews = fs.existsSync(REVIEWS_DIR)
    ? fs
        .readdirSync(REVIEWS_DIR)
        .filter(f => f.endsWith(".md"))
        .map(fileName => {
          const item = parseReviewMarkdown(
            fileName,
            fs.readFileSync(path.join(REVIEWS_DIR, fileName), "utf-8")
          );
          return validCategoryIds.has(item.category)
            ? item
            : { ...item, category: fallbackCategoryId };
        })
        .filter(r => (includeDrafts ? true : r.published))
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];

  return { site, categories, statusMachine, posts, reviews };
}

function blogContentPlugin(): Plugin {
  let isDev = false;
  let base = "/";

  return {
    name: "blog-content-virtual-module",
    configResolved(config) {
      isDev = config.command === "serve";
      base = config.base.endsWith("/") ? config.base : `${config.base}/`;
    },
    resolveId(id) {
      if (id === VIRTUAL_CONTENT_ID) {
        return RESOLVED_VIRTUAL_CONTENT_ID;
      }
      return null;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_CONTENT_ID) return null;
      const data = loadBlogContent(isDev);
      return [
        `export const siteConfig = ${JSON.stringify(data.site)};`,
        `export const categories = ${JSON.stringify(data.categories)};`,
        `export const statusMachine = ${JSON.stringify(data.statusMachine)};`,
        `export const posts = ${JSON.stringify(data.posts)};`,
        `export const reviews = ${JSON.stringify(data.reviews)};`,
      ].join("\n");
    },
    transformIndexHtml(html) {
      const site = loadSiteConfig();
      const theme = resolveThemeArtifacts(site, base);

      const tags: HtmlTagDescriptor[] = [
        ...theme.stylesheets.map<HtmlTagDescriptor>(href => ({
          tag: "link",
          attrs: { rel: "stylesheet", href },
          injectTo: "head",
        })),
        {
          tag: "style",
          attrs: { id: "site-theme-tokens" },
          children: theme.css,
          injectTo: "head",
        },
      ];

      const escapedTitle = site.title
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      const updatedHtml = html
        .replace(
          /<html([^>]*?)class="[^"]*"/,
          `<html$1class="${theme.colorScheme}"`
        )
        .replace(
          /<meta name="theme-color" content="[^"]*" \/>/,
          `<meta name="theme-color" content="${theme.themeColor}" />`
        )
        .replace(/<title>[^<]*<\/title>/, `<title>${escapedTitle}</title>`);

      return { html: updatedHtml, tags };
    },
    configureServer(server) {
      server.watcher.add(CONTENT_DIR);
      const handleContentChange = (filePath: string) => {
        const normalized = path.resolve(filePath);
        if (!normalized.startsWith(CONTENT_DIR)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_CONTENT_ID);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", handleContentChange);
      server.watcher.on("change", handleContentChange);
      server.watcher.on("unlink", handleContentChange);
    },
  };
}

function githubPagesSpaPlugin(): Plugin {
  let base = "/";
  let outDir = "";

  return {
    name: "github-pages-spa-404",
    apply: "build",
    configResolved(config) {
      base = config.base.endsWith("/") ? config.base : `${config.base}/`;
      outDir = config.build.outDir;
    },
    closeBundle() {
      const target404 = path.join(outDir, "404.html");
      const html = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <title>Redirecting...</title>
    <script>
      (function () {
        var base = ${JSON.stringify(base)};
        var l = window.location;
        var path = l.pathname;
        if (base !== "/" && path.toLowerCase().indexOf(base.toLowerCase()) === 0) {
          path = "/" + path.slice(base.length);
        }
        if (!path.startsWith("/")) path = "/" + path;
        try {
          sessionStorage.setItem("__spa_redirect__", path + l.search + l.hash);
        } catch (e) {}
        l.replace(base);
      })();
    </script>
  </head>
  <body></body>
</html>
`;
      fs.writeFileSync(target404, html, "utf-8");
      fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf-8");
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [
    react(),
    tailwindcss(),
    blogContentPlugin(),
    githubPagesSpaPlugin(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(ROOT_DIR, "client", "src"),
      "@shared": path.resolve(ROOT_DIR, "shared"),
      "@content": path.resolve(ROOT_DIR, "content"),
    },
  },
  root: path.resolve(ROOT_DIR, "client"),
  publicDir: path.resolve(ROOT_DIR, "client", "public"),
  build: {
    outDir: path.resolve(ROOT_DIR, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    host: true,
    port: 3000,
  },
});
