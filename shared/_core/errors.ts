/**
 * INPUT: 无
 * OUTPUT: HttpError类 + 便捷错误构造函数
 * POS: 错误处理基础设施，统一HTTP错误响应
 *
 * 一旦我被更新，务必更新我的开头注释以及 shared/MEMORY.md
 */

/**
 * Base HTTP error class with status code.
 * Throw this from route handlers to send specific HTTP errors.
 */
export class HttpError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "HttpError";
  }
}

// Convenience constructors
export const BadRequestError = (msg: string) => new HttpError(400, msg);
export const UnauthorizedError = (msg: string) => new HttpError(401, msg);
export const ForbiddenError = (msg: string) => new HttpError(403, msg);
export const NotFoundError = (msg: string) => new HttpError(404, msg);
