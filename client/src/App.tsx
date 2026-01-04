/**
 * INPUT: 无外部依赖，使用自身定义的页面组件
 * OUTPUT: 渲染带路由的应用结构（导航+内容+页脚）
 * POS: 应用根组件，路由与全局布局中心
 *
 * 一旦我被更新，务必更新我的开头注释以及 client/MEMORY.md
 */

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import Footer from "./components/Footer";
import Navigation from "./components/Navigation";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import Home from "./pages/Home";
import Blog from "./pages/Blog";
import ArticleDetail from "./pages/ArticleDetail";
import Tags from "./pages/Tags";
import Search from "./pages/Search";
import Files from "./pages/Files";
import Documents from "./pages/Documents";
import DbArticleDetail from "./pages/DbArticleDetail";
import ArticleManager from "./pages/ArticleManager";
import ArticleEditor from "./pages/ArticleEditor";
import About from "./pages/About";
import AboutCategory from "./pages/AboutCategory";
import AboutReviewDetail from "./pages/AboutReviewDetail";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/blog"} component={Tags} />
      <Route path={"/blog/:id"} component={ArticleDetail} />
      <Route path={"/tags"} component={Tags} />
      <Route path={"/search"} component={Search} />
      <Route path={"/documents"} component={Documents} />
      <Route path={"/files"} component={Files} />
      <Route path={"/article/:slug"} component={DbArticleDetail} />
      <Route path={"/about"} component={About} />
      <Route path={"/about/:category"} component={AboutCategory} />
      <Route path={"/about/:category/:slug"} component={AboutReviewDetail} />
      <Route path={"/manage"} component={ArticleManager} />
      <Route path={"/editor"} component={ArticleEditor} />
      <Route path={"/editor/:id"} component={ArticleEditor} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ThemeProvider
          defaultTheme="dark"
          // switchable
        >
          <TooltipProvider>
            <Toaster />
            <div className="flex flex-col min-h-screen bg-retro-dark text-retro-green">
              {/* Navigation */}
              <Navigation />
              
              {/* Main Content */}
              <main className="flex-1">
                <Router />
              </main>
              
              {/* Footer */}
              <Footer />
            </div>
          </TooltipProvider>
        </ThemeProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
