/**
 * INPUT: App.tsx, index.css, lib/chunkRecovery.ts
 * OUTPUT: 挂载纯静态 React 应用并注册 Vite 失效分包自动恢复监听
 * POS: 应用启动入口
 */

import { tryRecoverChunkError } from "@/lib/chunkRecovery";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

window.addEventListener("vite:preloadError", event => {
  event.preventDefault();
  tryRecoverChunkError();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
