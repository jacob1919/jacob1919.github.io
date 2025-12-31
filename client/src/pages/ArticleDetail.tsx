import { useParams } from 'wouter';
import { getArticleById } from '@/lib/articles';

/**
 * Article Detail Page - Retro 8-Bit Style
 * 静态文章详情页（已废弃，所有文章现在从数据库读取）
 */
export default function ArticleDetail() {
  // 静态文章已清空，始终显示 404
  return (
    <main className="flex-1 bg-retro-dark">
      <div className="container py-16">
        <div className="text-center space-y-6">
          <h1 className="text-retro-green text-4xl">404 - ARTICLE NOT FOUND</h1>
          <p className="text-retro-green-light text-lg">
            静态文章已迁移至数据库，请查看博客列表页面。
          </p>
          <a href="/blog" className="btn-retro inline-block">
            &lt; VIEW ALL ARTICLES
          </a>
        </div>
      </div>
    </main>
  );
}
