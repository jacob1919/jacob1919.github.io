/// <reference types="react-syntax-highlighter" />

declare module "virtual:blog-content" {
  import type {
    CategoryConfig,
    PostItem,
    ReviewItem,
    SiteConfig,
  } from "@shared/types";

  export const siteConfig: SiteConfig;
  export const categories: CategoryConfig[];
  export const posts: PostItem[];
  export const reviews: ReviewItem[];
}
