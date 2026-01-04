import { trpc } from '@/lib/trpc';
import { Link } from 'wouter';
import { Book, Film, Music, Gamepad2, ArrowRight } from 'lucide-react';

/**
 * About Page - My Mental World
 * Design: 四大板块入口（文字、视频、音乐、游戏）
 */
export default function About() {
  const { data: reviews, isLoading } = trpc.reviews.list.useQuery();

  // 按类别分组统计
  const categoryStats = {
    books: reviews?.filter(r => r.category === 'books').length || 0,
    movies: reviews?.filter(r => r.category === 'movies').length || 0,
    music: reviews?.filter(r => r.category === 'music').length || 0,
    games: reviews?.filter(r => r.category === 'games').length || 0,
  };

  // 最近每个类别的第一篇
  const latestReviews = {
    books: reviews?.filter(r => r.category === 'books')[0],
    movies: reviews?.filter(r => r.category === 'movies')[0],
    music: reviews?.filter(r => r.category === 'music')[0],
    games: reviews?.filter(r => r.category === 'games')[0],
  };

  const categories = [
    {
      id: 'books',
      title: '文字',
      subtitle: 'Books & Articles',
      icon: Book,
      color: 'retro-green',
      description: '互联网文章、电子书、散文随笔',
      stats: categoryStats.books,
      latest: latestReviews.books,
    },
    {
      id: 'movies',
      title: '视频',
      subtitle: 'Movies & TV',
      icon: Film,
      color: 'retro-cyan',
      description: '电影、电视剧、动漫、纪录片',
      stats: categoryStats.movies,
      latest: latestReviews.movies,
    },
    {
      id: 'music',
      title: '音乐',
      subtitle: 'Music',
      icon: Music,
      color: 'retro-green-light',
      description: '专辑、单曲、现场演出',
      stats: categoryStats.music,
      latest: latestReviews.music,
    },
    {
      id: 'games',
      title: '游戏',
      subtitle: 'Video Games',
      icon: Gamepad2,
      color: 'retro-green',
      description: '电子游戏、独立游戏、主机游戏',
      stats: categoryStats.games,
      latest: latestReviews.games,
    },
  ] as const;

  return (
    <main className="flex-1 bg-retro-dark">
      {/* Header */}
      <div className="bg-retro-dark border-b-4 border-retro-green">
        <div className="container py-12">
          <h1 className="text-retro-green text-3xl md:text-4xl mb-4 leading-tight">
            我的精神世界
          </h1>
          <p className="text-retro-green-light text-lg">
            探索我对文字、视频、音乐和游戏的思考与感悟
          </p>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="container py-12">
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-retro-green text-xl">加载中...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.id}
                  href={`/about/${category.id}`}
                  className="block group"
                >
                  <div className="card-retro h-full">
                    {/* Category Header */}
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className={`text-${category.color} bg-green-900/30 p-3 border-2 border-${category.color} rounded`}>
                          <Icon size={32} />
                        </div>
                        <div>
                          <h2 className="text-retro-green text-2xl group-hover:text-retro-cyan transition-colors">
                            {category.title}
                          </h2>
                          <p className="text-retro-green-light text-sm">
                            {category.subtitle}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="text-retro-cyan group-hover:translate-x-1 transition-transform" size={24} />
                    </div>

                    {/* Description */}
                    <p className="text-retro-green-light mb-4">
                      {category.description}
                    </p>

                    {/* Stats */}
                    <div className="flex items-center gap-2 text-retro-green border-t-2 border-green-900 pt-3">
                      <span className="text-sm">{category.stats} 篇 review</span>
                    </div>

                    {/* Latest Review */}
                    {category.latest && (
                      <div className="mt-4 pt-4 border-t border-green-900">
                        <p className="text-retro-green-light text-xs mb-1">最新</p>
                        <p className="text-retro-green text-sm line-clamp-1">
                          {category.latest.title}
                        </p>
                        {category.latest.rating > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <span className="text-retro-cyan text-xs">
                              ★ {category.latest.rating}/10
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Footer Message */}
        <div className="mt-16 text-center">
          <p className="text-retro-green-light text-sm">
            记录那些触动我的瞬间，分享我的思考
          </p>
        </div>
      </div>
    </main>
  );
}
