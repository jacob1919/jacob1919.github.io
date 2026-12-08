/**
 * INPUT: 页面组件, Navigation, Footer, ErrorBoundary, lazyWithReload
 * OUTPUT: 渲染支持 GitHub Pages 根路径/子路径与自动回顶的 SPA 布局
 * POS: 应用根组件与路由中心（仅对重型 Markdown 详情页做带自动恢复的懒加载）
 */

import { lazyWithReload } from "@/lib/chunkRecovery";
import { Suspense, useEffect } from "react";
import { Route, Router as WouterRouter, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import Footer from "./components/Footer";
import Navigation from "./components/Navigation";
import About from "./pages/About";
import AboutCategory from "./pages/AboutCategory";
import Blog from "./pages/Blog";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Search from "./pages/Search";
import StatusMachine from "./pages/StatusMachine";
import Tags from "./pages/Tags";

const ArticleDetail = lazyWithReload(() => import("./pages/ArticleDetail"));
const AboutReviewDetail = lazyWithReload(
  () => import("./pages/AboutReviewDetail")
);

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");

function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [location]);

  return null;
}

function PageFallback() {
  return (
    <div className="container py-20 text-xs text-retro-dim">Loading...</div>
  );
}

function Routes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/blog" component={Blog} />
        <Route path="/blog/:slug" component={ArticleDetail} />
        <Route path="/article/:slug" component={ArticleDetail} />
        <Route path="/tags" component={Tags} />
        <Route path="/search" component={Search} />
        <Route path="/about" component={About} />
        <Route path="/about/:category" component={AboutCategory} />
        <Route path="/about/:category/:slug" component={AboutReviewDetail} />
        <Route path="/status" component={StatusMachine} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WouterRouter base={BASE_PATH}>
        <ScrollToTop />
        <div className="flex flex-col min-h-screen bg-retro-dark text-retro-body">
          <Navigation />
          <div className="flex-1">
            <Routes />
          </div>
          <Footer />
        </div>
      </WouterRouter>
    </ErrorBoundary>
  );
}
