import Hero from "@/components/Hero";
import BlogCard from "@/components/BlogCard";
import { articles as staticArticles } from "@/lib/articles";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

/**
 * Home Page - Retro 8-Bit Blog
 * Design: Hero section with background, article grid, retro styling
 */

export default function Home() {
  const { user, loading, error, isAuthenticated, logout } = useAuth();
  const { language } = useLanguage();
  
  // Fetch articles from database
  const { data: dbArticles, isLoading } = trpc.articles.list.useQuery();
  
  // Combine database articles with static articles, prioritizing database articles
  const allArticles = [
    ...(dbArticles || []).filter(a => a.published === 'published').map(article => ({
      id: article.id,
      title: article.title,
      excerpt: article.excerpt || '',
      date: article.date ? new Date(article.date).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' }) : '',
      tags: typeof article.tags === 'string' ? JSON.parse(article.tags) : article.tags || [],
      image: article.image || '/images/article-placeholder.png',
      slug: article.slug,
      isFromDb: true,
    })),
    ...staticArticles.slice(0, 6).map(article => ({
      id: article.id,
      title: article.title,
      excerpt: article.excerpt,
      date: article.date,
      tags: article.tags,
      image: article.image,
      slug: article.id.toString(),
      isFromDb: false,
    })),
  ].slice(0, 6);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <Hero />

      {/* Latest Articles Section */}
      <section className="py-16 bg-retro-dark grid-bg" style={{marginTop: '-26px', height: '107px'}}>
        <div className="container" style={{marginTop: '-35px'}}>
          {/* Section Header */}
          <div className="mb-12">
            <h2 className="text-retro-green mb-4">
              {language === 'zh' ? '最新文章' : 'LATEST ARTICLES'}
            </h2>
            <div className="w-32 h-1 bg-retro-green" />
          </div>

          {/* Articles Grid - 2 rows x 3 columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {isLoading ? (
              <div className="col-span-3 text-center text-retro-green-light">
                {language === 'zh' ? '加载中...' : 'Loading...'}
              </div>
            ) : (
              allArticles.map((article) => (
                <BlogCard 
                  key={article.isFromDb ? `db-${article.id}` : `static-${article.id}`} 
                  id={article.id}
                  title={article.title}
                  excerpt={article.excerpt}
                  date={article.date}
                  tags={article.tags}
                  image={article.image}
                  slug={article.slug}
                  isFromDb={article.isFromDb}
                />
              ))
            )}
          </div>

          {/* View All Button */}
          <div className="mt-12 text-center">
            <a href="/blog" className="btn-retro">
              {language === 'zh' ? '查看所有文章' : 'VIEW ALL ARTICLES'}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
