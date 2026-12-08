/// <reference types="react-syntax-highlighter" />

declare module "virtual:blog-content" {
  import type {
    CategoryConfig,
    PostItem,
    ReviewItem,
    SiteConfig,
    StatusMachine,
  } from "@shared/types";

  export const siteConfig: SiteConfig;
  export const categories: CategoryConfig[];
  export const statusMachine: StatusMachine;
  export const posts: PostItem[];
  export const reviews: ReviewItem[];
}
