/**
 * INPUT: server/routers.ts的AppRouter类型
 * OUTPUT: tRPC React Hook客户端，用于调用后端API
 * POS: 前后端通信桥梁，所有API调用的入口
 *
 * 一旦我被更新，务必更新我的开头注释以及 client/MEMORY.md
 */

import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "../../../server/routers";

export const trpc = createTRPCReact<AppRouter>();
