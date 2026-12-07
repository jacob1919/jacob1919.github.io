/**
 * INPUT: App.tsx, index.css
 * OUTPUT: 挂载纯静态 React 应用到 DOM
 * POS: 应用启动入口
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
