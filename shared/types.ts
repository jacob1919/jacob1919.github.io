/**
 * INPUT: 无
 * OUTPUT: 可扩展的博客文章、精神世界测评、分类与主题/字体配置共享类型
 * POS: 构建期与前端共享的类型定义中心
 */

export type ReviewCategory = string;

export type ThemePresetId = "phosphor" | "amber" | "paper";

export type FontPresetId =
  | "hack-wenkai"
  | "maple-mono"
  | "editorial-sans"
  | "editorial-serif"
  | "system-mono";

export type CategoryIconId =
  | "book"
  | "film"
  | "music"
  | "gamepad"
  | "headphones"
  | "code"
  | "compass"
  | "camera"
  | "feather"
  | "cpu"
  | "globe"
  | "coffee"
  | "bookmark"
  | "sparkles";

export type CategoryAccentId = "green" | "cyan" | "amber";

export interface CategoryConfig {
  id: string;
  title: string;
  description?: string;
  icon?: CategoryIconId;
  accent?: CategoryAccentId;
}

export interface CustomFontFace {
  family: string;
  /** File path under client/public/ (e.g. "/fonts/MyFont.woff2") or absolute URL */
  src: string;
  weight?: string;
  style?: "normal" | "italic";
  format?: "woff2" | "woff" | "truetype" | "opentype";
}

export interface FontConfig {
  preset?: FontPresetId;
  body?: string;
  heading?: string;
  mono?: string;
  /** External CSS URLs (e.g. Google Fonts / CDN font stylesheets) */
  stylesheets?: string[];
  /** Self-hosted font files placed in client/public/fonts/ */
  faces?: CustomFontFace[];
}

export interface ThemeColorsOverride {
  bgBase?: string;
  bgSurface?: string;
  bgElevated?: string;
  bgChrome?: string;
  bgCode?: string;
  textBody?: string;
  textSecondary?: string;
  textDim?: string;
  accentPrimary?: string;
  accentWarm?: string;
  accentCool?: string;
  border?: string;
}

export interface ThemeConfig {
  preset?: ThemePresetId;
  fonts?: FontConfig;
  colors?: ThemeColorsOverride;
  readingWidth?: string;
  fontSize?: string;
}

export interface PostItem {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  excerpt: string;
  content: string;
  readTime: number;
  published: boolean;
  fileName: string;
}

export interface ReviewItem {
  slug: string;
  title: string;
  category: ReviewCategory;
  rating: number;
  year?: number;
  creator?: string;
  date: string;
  tags: string[];
  excerpt: string;
  coverImage?: string;
  content: string;
  published: boolean;
  fileName: string;
}

export type StatusField = "reading" | "playing" | "listening" | "focus";

export interface SiteStatus {
  reading?: string;
  playing?: string;
  listening?: string;
  focus?: string;
}

export interface StatusEventInput extends SiteStatus {
  id?: string;
  date: string;
  trigger?: string;
  note?: string;
}

export interface StatusFieldChange {
  field: StatusField;
  from?: string;
  to?: string;
}

export interface StatusNode {
  id: string;
  index: number;
  date: string;
  trigger: string;
  note?: string;
  state: SiteStatus;
  changes: StatusFieldChange[];
  dwellDaysFromPrev?: number;
  revisitedOf?: string;
  isCurrent: boolean;
}

export interface StatusTransition {
  id: string;
  fromId: string;
  toId: string;
  date: string;
  trigger: string;
  note?: string;
  dwellDays?: number;
  changes: StatusFieldChange[];
}

export interface StatusTrackEntry {
  stateId: string;
  date: string;
  value: string;
  trigger: string;
  note?: string;
}

export interface StatusMachine {
  nodes: StatusNode[];
  transitions: StatusTransition[];
  current: StatusNode | null;
  tracks: Record<StatusField, StatusTrackEntry[]>;
}

export interface ContactLink {
  label: string;
  url: string;
}

export interface SiteContact {
  note?: string;
  email?: string;
  github?: string;
  twitter?: string;
  website?: string;
  links?: ContactLink[];
}

export interface HomeConfig {
  recentPosts?: number;
  recentReviews?: number;
}

export interface SiteConfig {
  title: string;
  author: string;
  theme?: ThemeConfig;
  home?: HomeConfig;
  status?: SiteStatus;
  contact?: SiteContact;
  categories?: CategoryConfig[];
}

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}
