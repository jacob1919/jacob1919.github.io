import { usePageTitle } from "@/lib/usePageTitle";
import { Link } from "wouter";

export default function NotFound() {
  usePageTitle("404");

  return (
    <main className="py-20">
      <div className="container max-w-md">
        <div className="terminal-panel p-10 text-center space-y-5">
          <div className="text-retro-amber text-xs font-semibold">404</div>
          <h1 className="text-2xl font-bold text-retro-body">页面不存在</h1>
          <div className="pt-2 flex items-center justify-center gap-3">
            <Link href="/" className="btn-retro text-xs">
              返回首页
            </Link>
            <Link href="/blog" className="btn-retro-outline text-xs">
              浏览文章
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
