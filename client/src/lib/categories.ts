/**
 * INPUT: lucide-react, @/lib/content, @shared/types
 * OUTPUT: 精神世界分类图标与强调色映射表（全站单一数据源）
 * POS: 动态分类 UI 适配层，新增分类只需改 content/site.json 即可全局生效
 */

import { getCategories, getCategoryById } from "@/lib/content";
import type {
  CategoryAccentId,
  CategoryConfig,
  CategoryIconId,
} from "@shared/types";
import {
  Book,
  Bookmark,
  Camera,
  Code2,
  Coffee,
  Compass,
  Cpu,
  Feather,
  Film,
  Gamepad2,
  Globe,
  Headphones,
  Music,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<CategoryIconId, LucideIcon> = {
  book: Book,
  film: Film,
  music: Music,
  gamepad: Gamepad2,
  headphones: Headphones,
  code: Code2,
  compass: Compass,
  camera: Camera,
  feather: Feather,
  cpu: Cpu,
  globe: Globe,
  coffee: Coffee,
  bookmark: Bookmark,
  sparkles: Sparkles,
};

const ACCENT_MAP: Record<CategoryAccentId, string> = {
  green: "text-retro-green border-retro-green/40 bg-retro-green/10",
  cyan: "text-retro-cyan border-retro-cyan/40 bg-retro-cyan/10",
  amber: "text-retro-amber border-retro-amber/40 bg-retro-amber/10",
};

export interface ResolvedCategoryUI extends CategoryConfig {
  Icon: LucideIcon;
  accentClass: string;
}

export function resolveCategoryUI(category: CategoryConfig): ResolvedCategoryUI {
  const Icon = (category.icon && ICON_MAP[category.icon]) || Bookmark;
  const accentClass =
    (category.accent && ACCENT_MAP[category.accent]) || ACCENT_MAP.green;
  return {
    ...category,
    Icon,
    accentClass,
  };
}

export function getAllCategoriesUI(): ResolvedCategoryUI[] {
  return getCategories().map(resolveCategoryUI);
}

export function getCategoryUI(id: string | undefined): ResolvedCategoryUI {
  const found = getCategoryById(id);
  if (found) return resolveCategoryUI(found);
  return {
    id: id || "other",
    title: id || "其他",
    Icon: Bookmark,
    accentClass: ACCENT_MAP.green,
  };
}
