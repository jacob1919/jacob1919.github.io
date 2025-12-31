/**
 * INPUT: drizzle/schema.ts（数据库类型）, _core/errors.ts（错误类型）
 * OUTPUT: 统一导出所有共享类型
 * POS: 类型系统中心，前后端类型同步的桥梁
 *
 * 一旦我被更新，务必更新我的开头注释以及 shared/MEMORY.md
 */

/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";
