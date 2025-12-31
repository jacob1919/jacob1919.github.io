import { articles as staticArticles } from '@/lib/articles';
import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/translations';
import { Link } from 'wouter';
import { Calendar } from 'lucide-react';
import { trpc } from '@/lib/trpc';

/**
 * Blog Page - Retro 8-Bit Style
 * Design: Display all blog articles in a list layout with background image
 */
export default function Blog() {
  const { language } = useLanguage();
  
  // Fetch articles from database
  const { data: dbArticles, isLoading } = trpc.articles.list.useQuery();
  
  // Combine database articles with static articles
  const allArticles = [
    ...(dbArticles || []).filter(a => a.published === 'published').map(article => ({
      id: article.id,
      title: article.title,
      date: article.date ? new Date(article.date).toLocaleDateString() : '',
      slug: article.slug,
      isFromDb: true,
    })),
    ...staticArticles.map(article => ({
      id: article.id,
      title: article.title,
      date: article.date,
      slug: article.id.toString(),
      isFromDb: false,
    })),
  ];

  return (
    <main className="flex-1 bg-retro-dark relative">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30"
        style={{
          backgroundImage: 'url(/images/hero-bg.png)',
        }}
      />

      {/* Content Overlay */}
      <div className="relative z-10">
        {/* Page Header */}
        <div className="bg-retro-dark/80 border-b-4 border-retro-green py-8" style={{height: '79px'}}>
          <div className="container max-w-4xl mx-auto px-4">
            <h1 className="text-retro-green text-3xl md:text-4xl mb-2 leading-tight font-mono" style={{marginTop: '-37px'}}>
              {language === 'zh' ? '所有文章' : 'ALL ARTICLES'}
            </h1>
            <p className="text-retro-green-light text-sm md:text-base font-mono">
              {language === 'zh' 
                ? `共 ${allArticles.length} 篇文章`
                : `${allArticles.length} articles in total`
              }
            </p>
          </div>
        </div>

        {/* Articles List */}
        <div className="container max-w-4xl mx-auto px-4" style={{paddingTop: '18px', paddingBottom: '19px'}}>
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center text-retro-green-light py-8">
                {language === 'zh' ? '加载中...' : 'Loading...'}
              </div>
            ) : (
              allArticles.map((article) => (
                <Link
                  key={article.isFromDb ? `db-${article.id}` : `static-${article.id}`}
                  href={article.isFromDb ? `/article/${article.slug}` : `/blog/${article.id}`}
                  className="block group"
                >
                  <div className="
                    flex items-center gap-6 p-4
                    border-2 border-retro-green
                    hover:bg-green-900/20 transition-colors
                    group-hover:shadow-lg group-hover:shadow-retro-green/50
                  ">
                    {/* Date - Left Side */}
                    <div className="flex items-center gap-2 text-retro-green-light text-sm font-mono flex-shrink-0 min-w-fit">
                      <Calendar size={16} />
                      <span>{new Date(article.date).toLocaleDateString()}</span>
                    </div>

                    {/* Divider */}
                    <div className="w-px h-8 bg-green-900" />

                    {/* Title - Right Side */}
                    <h2 className="text-retro-green text-lg md:text-xl group-hover:text-retro-cyan transition-colors font-mono line-clamp-2 flex-1">
                      {article.title}
                    </h2>

                    {/* Arrow Indicator */}
                    <div className="text-retro-cyan text-sm font-mono flex-shrink-0">
                      →
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Scanlines effect */}
      <div className="absolute inset-0 pointer-events-none scanlines" />
    </main>
  );
}
