/**
 * INPUT: 无
 * OUTPUT: 全局常量（Cookie名、超时、错误消息）
 * POS: 应用配置中心，前后端共享的常量定义
 *
 * 一旦我被更新，务必更新我的开头注释以及 shared/MEMORY.md
 */

export const COOKIE_NAME = "app_session_id";
export const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365;
export const AXIOS_TIMEOUT_MS = 30_000;
export const UNAUTHED_ERR_MSG = 'Please login (10001)';
export const NOT_ADMIN_ERR_MSG = 'You do not have required permission (10002)';
