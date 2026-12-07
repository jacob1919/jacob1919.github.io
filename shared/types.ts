/**
 * INPUT: 无
 * OUTPUT: 博客文章、书影音游测评与站点配置共享类型
 * POS: 前后端与构建期内容引擎的共享类型定义中心
 */

export type ReviewCategory = "books" | "movies" | "music" | "games";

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

export interface SiteStatus {
  reading?: string;
  playing?: string;
  listening?: string;
  focus?: string;
}

export interface SiteContact {
  note?: string;
  email?: string;
  github?: string;
  twitter?: string;
  website?: string;
}

export interface SiteConfig {
  title: string;
  author: string;
  status?: SiteStatus;
  contact?: SiteContact;
}

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}
