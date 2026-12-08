/**
 * INPUT: shared/types.ts
 * OUTPUT: 默认分类配置、内置字体/配色预设与构建期 CSS 变量/字体声明生成器
 * POS: 全站可扩展主题、字体与分类系统的单一事实源
 */

import type {
  CategoryConfig,
  CustomFontFace,
  FontPresetId,
  SiteConfig,
  ThemeColorsOverride,
  ThemePresetId,
} from "./types";

export const DEFAULT_CATEGORIES: CategoryConfig[] = [
  {
    id: "books",
    title: "文字",
    description: "书籍、长文与非虚构写作",
    icon: "book",
    accent: "green",
  },
  {
    id: "movies",
    title: "影像",
    description: "电影、剧集、动画与纪录片",
    icon: "film",
    accent: "cyan",
  },
  {
    id: "music",
    title: "音乐",
    description: "专辑、器乐与声音收藏",
    icon: "music",
    accent: "amber",
  },
  {
    id: "games",
    title: "游戏",
    description: "CRPG、独立游戏与交互叙事",
    icon: "gamepad",
    accent: "green",
  },
];

export interface ResolvedPalette {
  colorScheme: "dark" | "light";
  bgBase: string;
  bgSurface: string;
  bgElevated: string;
  bgChrome: string;
  bgCode: string;
  bgCodeHeader: string;
  textBody: string;
  textHeading: string;
  textSecondary: string;
  textDim: string;
  accentPrimary: string;
  accentPrimaryHover: string;
  accentPrimaryFg: string;
  accentWarm: string;
  accentCool: string;
  border: string;
  dotColor: string;
  quoteText: string;
  strongText: string;
}

export const THEME_PRESETS: Record<ThemePresetId, ResolvedPalette> = {
  phosphor: {
    colorScheme: "dark",
    bgBase: "#0b0f0d",
    bgSurface: "#111714",
    bgElevated: "#17201b",
    bgChrome: "#080b0a",
    bgCode: "#0d1310",
    bgCodeHeader: "#121a16",
    textBody: "#d8e6df",
    textHeading: "#eef6f2",
    textSecondary: "#8ca899",
    textDim: "#587063",
    accentPrimary: "#39d98a",
    accentPrimaryHover: "#52e59b",
    accentPrimaryFg: "#08120d",
    accentWarm: "#f5a623",
    accentCool: "#38bdf8",
    border: "#223028",
    dotColor: "rgba(57, 217, 138, 0.045)",
    quoteText: "#c9d9d0",
    strongText: "#ffffff",
  },
  amber: {
    colorScheme: "dark",
    bgBase: "#100d0a",
    bgSurface: "#18130e",
    bgElevated: "#211a13",
    bgChrome: "#0b0907",
    bgCode: "#14100c",
    bgCodeHeader: "#1c1610",
    textBody: "#eadfd2",
    textHeading: "#f8efe4",
    textSecondary: "#b09a82",
    textDim: "#786552",
    accentPrimary: "#f5a623",
    accentPrimaryHover: "#ffb944",
    accentPrimaryFg: "#140e06",
    accentWarm: "#fb7185",
    accentCool: "#38bdf8",
    border: "#33271c",
    dotColor: "rgba(245, 166, 35, 0.045)",
    quoteText: "#dfd0be",
    strongText: "#fff9f2",
  },
  paper: {
    colorScheme: "light",
    bgBase: "#f6f5f0",
    bgSurface: "#ffffff",
    bgElevated: "#efede6",
    bgChrome: "#eceae2",
    bgCode: "#161b18",
    bgCodeHeader: "#1f2622",
    textBody: "#242926",
    textHeading: "#111513",
    textSecondary: "#526058",
    textDim: "#7c8a82",
    accentPrimary: "#0f8a52",
    accentPrimaryHover: "#0b7042",
    accentPrimaryFg: "#ffffff",
    accentWarm: "#b86b00",
    accentCool: "#0284c7",
    border: "#d8ddd9",
    dotColor: "rgba(15, 138, 82, 0.07)",
    quoteText: "#3a463f",
    strongText: "#0d1210",
  },
};

export interface FontPresetSpec {
  body: string;
  heading: string;
  mono: string;
}

export const FONT_PRESETS: Record<FontPresetId, FontPresetSpec> = {
  "hack-wenkai": {
    body: '"HackWenKaiMono", "Maple Mono", "PingFang SC", "Microsoft YaHei", monospace',
    heading:
      '"HackWenKaiMono", "Maple Mono", "PingFang SC", "Microsoft YaHei", monospace',
    mono: '"HackWenKaiMono", "Maple Mono", "JetBrains Mono", "Consolas", monospace',
  },
  "maple-mono": {
    body: '"Maple Mono", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "JetBrains Mono", monospace',
    heading:
      '"Maple Mono", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", monospace',
    mono: '"Maple Mono", "JetBrains Mono", "Fira Code", "Consolas", monospace',
  },
  "editorial-sans": {
    body: '"Inter", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif',
    heading:
      '"Inter", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif',
    mono: '"Maple Mono", "JetBrains Mono", "Fira Code", "Consolas", monospace',
  },
  "editorial-serif": {
    body: '"Source Serif 4", "Noto Serif SC", "Songti SC", "STSong", Georgia, serif',
    heading:
      '"Source Serif 4", "Noto Serif SC", "Songti SC", "STSong", Georgia, serif',
    mono: '"Maple Mono", "JetBrains Mono", "Fira Code", "Consolas", monospace',
  },
  "system-mono": {
    body: 'ui-monospace, "Cascadia Mono", "SFMono-Regular", Menlo, Consolas, "PingFang SC", "Microsoft YaHei", monospace',
    heading:
      'ui-monospace, "Cascadia Mono", "SFMono-Regular", Menlo, Consolas, "PingFang SC", "Microsoft YaHei", monospace',
    mono: 'ui-monospace, "Cascadia Mono", "SFMono-Regular", Menlo, Consolas, monospace',
  },
};

export function resolveCategories(site: SiteConfig): CategoryConfig[] {
  if (Array.isArray(site.categories) && site.categories.length > 0) {
    return site.categories.filter(c => Boolean(c?.id && c?.title));
  }
  return DEFAULT_CATEGORIES;
}

function inferFontFormat(src: string, explicit?: CustomFontFace["format"]) {
  if (explicit) return explicit;
  const clean = src.split("?")[0].toLowerCase();
  if (clean.endsWith(".woff2")) return "woff2";
  if (clean.endsWith(".woff")) return "woff";
  if (clean.endsWith(".otf")) return "opentype";
  return "truetype";
}

function prefixBase(src: string, base: string): string {
  if (
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:") ||
    src.startsWith("//")
  ) {
    return src;
  }
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  if (src.startsWith("/")) {
    if (normalizedBase !== "/" && src.startsWith(normalizedBase)) {
      return src;
    }
    return `${normalizedBase.replace(/\/$/, "")}${src}`;
  }
  return `${normalizedBase}${src}`;
}

export function resolveThemeArtifacts(site: SiteConfig, base = "/") {
  const theme = site.theme ?? {};
  const presetId: ThemePresetId =
    theme.preset && theme.preset in THEME_PRESETS ? theme.preset : "phosphor";
  const basePalette = THEME_PRESETS[presetId];
  const overrides: ThemeColorsOverride = theme.colors ?? {};

  const palette: ResolvedPalette = {
    ...basePalette,
    bgBase: overrides.bgBase || basePalette.bgBase,
    bgSurface: overrides.bgSurface || basePalette.bgSurface,
    bgElevated: overrides.bgElevated || basePalette.bgElevated,
    bgChrome: overrides.bgChrome || basePalette.bgChrome,
    bgCode: overrides.bgCode || basePalette.bgCode,
    textBody: overrides.textBody || basePalette.textBody,
    textSecondary: overrides.textSecondary || basePalette.textSecondary,
    textDim: overrides.textDim || basePalette.textDim,
    accentPrimary: overrides.accentPrimary || basePalette.accentPrimary,
    accentWarm: overrides.accentWarm || basePalette.accentWarm,
    accentCool: overrides.accentCool || basePalette.accentCool,
    border: overrides.border || basePalette.border,
  };

  const fontPresetId: FontPresetId =
    theme.fonts?.preset && theme.fonts.preset in FONT_PRESETS
      ? theme.fonts.preset
      : "maple-mono";
  const baseFonts = FONT_PRESETS[fontPresetId];

  const fontBody = theme.fonts?.body?.trim() || baseFonts.body;
  const fontHeading = theme.fonts?.heading?.trim() || baseFonts.heading;
  const fontMono = theme.fonts?.mono?.trim() || baseFonts.mono;
  const readingWidth = theme.readingWidth?.trim() || "72ch";
  const fontSize = theme.fontSize?.trim() || "1rem";

  const stylesheets = (theme.fonts?.stylesheets ?? [])
    .map(u => u.trim())
    .filter(Boolean)
    .map(u => prefixBase(u, base));

  const fontFaceRules = (theme.fonts?.faces ?? [])
    .filter(f => Boolean(f.family?.trim() && f.src?.trim()))
    .map(face => {
      const url = prefixBase(face.src.trim(), base);
      const format = inferFontFormat(face.src, face.format);
      const weight = face.weight || "100 900";
      const style = face.style || "normal";
      return `@font-face {\n  font-family: ${JSON.stringify(face.family.trim())};\n  src: url(${JSON.stringify(url)}) format(${JSON.stringify(format)});\n  font-weight: ${weight};\n  font-style: ${style};\n  font-display: swap;\n}`;
    });

  const rootVars = [
    `  color-scheme: ${palette.colorScheme};`,
    `  --font-body: ${fontBody};`,
    `  --font-heading: ${fontHeading};`,
    `  --font-mono: ${fontMono};`,
    `  --reading-width: ${readingWidth};`,
    `  --reading-font-size: ${fontSize};`,
    `  --bg-base: ${palette.bgBase};`,
    `  --bg-surface: ${palette.bgSurface};`,
    `  --bg-elevated: ${palette.bgElevated};`,
    `  --bg-chrome: ${palette.bgChrome};`,
    `  --bg-code: ${palette.bgCode};`,
    `  --bg-code-header: ${palette.bgCodeHeader};`,
    `  --text-body: ${palette.textBody};`,
    `  --text-heading: ${palette.textHeading};`,
    `  --text-secondary: ${palette.textSecondary};`,
    `  --text-dim: ${palette.textDim};`,
    `  --retro-dark: ${palette.bgBase};`,
    `  --retro-green: ${palette.accentPrimary};`,
    `  --retro-green-hover: ${palette.accentPrimaryHover};`,
    `  --retro-green-fg: ${palette.accentPrimaryFg};`,
    `  --retro-green-light: ${palette.textSecondary};`,
    `  --retro-amber: ${palette.accentWarm};`,
    `  --retro-cyan: ${palette.accentCool};`,
    `  --retro-border: ${palette.border};`,
    `  --dot-color: ${palette.dotColor};`,
    `  --quote-text: ${palette.quoteText};`,
    `  --strong-text: ${palette.strongText};`,
  ].join("\n");

  const css = [...fontFaceRules, `:root {\n${rootVars}\n}`].join("\n\n");

  return {
    colorScheme: palette.colorScheme,
    themeColor: palette.bgBase,
    stylesheets,
    css,
  };
}
