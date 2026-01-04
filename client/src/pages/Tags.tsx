import { trpc } from '@/lib/trpc';
import { useLocation } from 'wouter';
import { useEffect, useState } from 'react';
import BlogCard from '@/components/BlogCard';
import { Tag } from 'lucide-react';

/**
 * Tags Page - Retro 8-Bit Style
 * Design: Display all tags and their associated articles (from database)
 */
export default function Tags() {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Fetch articles from database
  const { data: dbArticles, isLoading } = trpc.articles.list.useQuery();

  // 只使用数据库中已发布的文章
  const articles = (dbArticles || [])
    .filter(a => a.published === 'published')
    .map(article => ({
      id: article.id,
      title: article.title,
      excerpt: article.excerpt,
      date: article.date ? new Date(article.date) : new Date(),
      tags: typeof article.tags === 'string' ? JSON.parse(article.tags) : (article.tags || []),
      image: article.image,
      slug: article.slug,
      isFromDb: true,
    }));

  // Extract and update selected tag from URL
  useEffect(() => {
    // Use window.location.search to get query parameters
    const queryParams = new URLSearchParams(window.location.search);
    const tag = queryParams.get('tag');
    setSelectedTag(tag ? decodeURIComponent(tag) : null);
  }, []);

  // Get all tags from articles and calculate counts
  const allTagsMap = new Map<string, number>();
  articles.forEach(article => {
    article.tags.forEach((tag: string) => {
      allTagsMap.set(tag, (allTagsMap.get(tag) || 0) + 1);
    });
  });
  const allTags = Array.from(allTagsMap.keys());
  const tagStats = Array.from(allTagsMap.entries()).map(([tag, count]) => ({
    tag,
    count,
  })).sort((a, b) => b.count - a.count);

  // Get articles for selected tag (exact matching with case-insensitive comparison)
  const filteredArticles = selectedTag
    ? articles.filter(article =>
        article.tags.some((t: string) => t.toLowerCase() === selectedTag.toLowerCase())
      )
    : articles;
  


  return (
    <main className="flex-1 bg-retro-dark">
      {/* Page Header */}
      <div className="bg-retro-dark border-b-4 border-retro-green">
        <div className="container py-12" style={{height: '52px', paddingTop: '47px', paddingBottom: '33px'}}>
          <h1 className="text-retro-green text-4xl md:text-5xl mb-4 leading-tight" style={{marginTop: '-44px', fontSize: '31px'}}>
            ARTICLE TAGS
          </h1>
          <p className="text-retro-green-light text-lg" style={{marginTop: '-21px'}}>
            {isLoading
              ? 'Loading articles...'
              : selectedTag
              ? `Showing ${filteredArticles.length} article${filteredArticles.length !== 1 ? 's' : ''} tagged with "${selectedTag}"`
              : `Browse ${allTags.length} categories with ${articles.length} articles`
            }
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Tag Cloud */}
          <aside className="lg:col-span-1">
            <div className="card-retro sticky top-24">
              <h3 className="text-retro-green text-lg border-b-2 border-retro-green pb-3 mb-4">
                ALL TAGS
              </h3>

              <div className="space-y-2">
                {/* Show all tags button */}
                <a
                  href="/tags"
                  className={`
                    block px-3 py-2 border text-sm transition-all
                    ${!selectedTag
                      ? 'bg-retro-green text-retro-dark border-retro-green font-bold'
                      : 'bg-green-900 text-retro-green-light border-retro-green hover:bg-retro-green hover:text-retro-dark'
                    }
                  `}
                >
                  ALL {isLoading ? '' : `(${articles.length})`}
                </a>

                {/* Individual tags */}
                {!isLoading && tagStats.map(({ tag, count }) => (
                  <a
                    key={tag}
                    href={`/tags?tag=${encodeURIComponent(tag)}`}
                    className={`
                      block px-3 py-2 border text-sm transition-all
                      ${selectedTag === tag
                        ? 'bg-retro-green text-retro-dark border-retro-green font-bold'
                        : 'bg-green-900 text-retro-green-light border-retro-green hover:bg-retro-green hover:text-retro-dark'
                      }
                    `}
                  >
                    <span className="capitalize">{tag}</span>
                    <span className="ml-2 text-xs opacity-75">({count})</span>
                  </a>
                ))}
              </div>

              {/* Tag Statistics */}
              {!isLoading && (
                <div className="mt-6 pt-4 border-t-2 border-green-900">
                  <p className="text-retro-green font-mono text-xs mb-3">STATISTICS</p>
                  <div className="space-y-2 text-sm text-retro-green-light">
                    <div className="flex justify-between">
                      <span>Total Tags:</span>
                      <span className="text-retro-green font-bold">{allTags.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Articles:</span>
                      <span className="text-retro-green font-bold">{articles.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg per Tag:</span>
                      <span className="text-retro-green font-bold">
                        {allTags.length > 0 ? (articles.length / allTags.length).toFixed(1) : '0'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Main Content - Articles */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-retro-green text-xl">Loading articles...</p>
              </div>
            ) : filteredArticles.length > 0 ? (
              <>
                {/* Tag Header */}
                {selectedTag && (
                  <div className="mb-8 pb-6 border-b-2 border-green-900">
                    <div className="flex items-center gap-3 mb-3">
                      <Tag className="text-retro-cyan" size={24} />
                      <h2 className="text-retro-green text-2xl capitalize">
                        {selectedTag}
                      </h2>
                    </div>
                    <p className="text-retro-green-light">
                      {filteredArticles.length} article{filteredArticles.length !== 1 ? 's' : ''} in this category
                    </p>
                  </div>
                )}

                {/* Articles Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredArticles.map((article: any) => (
                    <BlogCard
                      key={article.id}
                      id={article.id}
                      title={article.title}
                      excerpt={article.excerpt}
                      date={article.date}
                      tags={article.tags}
                      image={article.image}
                      slug={article.slug}
                      isFromDb={article.isFromDb}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-retro-green text-xl mb-4">
                  NO ARTICLES FOUND
                </p>
                <p className="text-retro-green-light mb-6">
                  No articles match the selected tag.
                </p>
                <a href="/tags" className="btn-retro inline-block">
                  VIEW ALL TAGS
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tag Cloud Section */}
      {!selectedTag && !isLoading && (
        <div className="border-t-4 border-retro-green bg-retro-dark">
          <div className="container py-12">
            <h3 className="text-retro-green text-2xl mb-8">TAG CLOUD</h3>

            <div className="flex flex-wrap gap-3 justify-center">
              {tagStats.map(({ tag, count }: { tag: string; count: number }) => {
                // Calculate size based on article count
                const maxCount = Math.max(...tagStats.map((t: { tag: string; count: number }) => t.count));
                const minCount = Math.min(...tagStats.map((t: { tag: string; count: number }) => t.count));
                const sizeRange = (maxCount - minCount) || 1;
                const sizePercent = ((count - minCount) / sizeRange) * 100;

                // Map size percent to text size classes
                let sizeClass = 'text-base';
                if (sizePercent > 75) sizeClass = 'text-2xl font-bold';
                else if (sizePercent > 50) sizeClass = 'text-xl';
                else if (sizePercent > 25) sizeClass = 'text-lg';

                return (
                  <a
                    key={tag}
                    href={`/tags?tag=${encodeURIComponent(tag)}`}
                    className={`
                      px-3 py-2 border border-retro-green text-retro-green-light
                      hover:bg-retro-green hover:text-retro-dark
                      transition-all capitalize ${sizeClass}
                    `}
                  >
                    {tag}
                  </a>
                );
              })}
            </div>

            <p className="text-retro-green-light text-center mt-8 text-sm">
              Click on any tag to filter articles by category
            </p>
          </div>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="border-t-4 border-retro-green bg-retro-dark">
        <div className="container py-8">
          <div className="flex justify-between items-center">
            <a href="/" className="text-retro-cyan hover:text-retro-green transition-colors">
              &lt; BACK TO HOME
            </a>
            <p className="text-retro-green-light text-sm">
              {selectedTag ? (
                <>
                  <a href="/tags" className="text-retro-cyan hover:text-retro-green">
                    VIEW ALL TAGS
                  </a>
                </>
              ) : (
                <>
                  Select a tag to filter articles
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
