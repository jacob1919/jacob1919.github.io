/// <reference types="react-syntax-highlighter" />

declare module "virtual:blog-content" {
  import type { PostItem, ReviewItem, SiteConfig } from "@shared/types";

  export const siteConfig: SiteConfig;
  export const posts: PostItem[];
  export const reviews: ReviewItem[];
}
