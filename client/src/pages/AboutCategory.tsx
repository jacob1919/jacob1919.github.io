import { useParams } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Link } from 'wouter';
import { Book, Film, Music, Gamepad2, Star, Calendar } from 'lucide-react';
import { useState } from 'react';

/**
 * About Category Page - Display reviews by category
 */
export default function AboutCategory() {
  const { category } = useParams<{ category: string }>();
  const [sortBy, setSortBy] = useState<'recent' | 'rating'>('recent');

  const { data: reviews, isLoading } = trpc.reviews.getByCategory.useQuery(
    { category: category as any },
    { enabled: !!category && ['books', 'movies', 'music', 'games'].includes(category) }
  );

  const categoryInfo = {
    books: { title: '文字', subtitle: 'Books & Articles', icon: Book, description: '互联网文章、电子书、散文随笔' },
    movies: { title: '视频', subtitle: 'Movies & TV', icon: Film, description: '电影、电视剧、动漫、纪录片' },
    music: { title: '音乐', subtitle: 'Music', icon: Music, description: '专辑、单曲、现场演出' },
    games: { title: '游戏', subtitle: 'Video Games', icon: Gamepad2, description: '电子游戏、独立游戏、主机游戏' },
  }[category as keyof typeof categoryInfo] || {
    title: category,
    subtitle: '',
    icon: Book,
    description: '',
  };

  const Icon = categoryInfo.icon;

  // 排序逻辑
  const sortedReviews = [...(reviews || [])].sort((a, b) => {
    if (sortBy === 'rating') {
      return (b.rating || 0) - (a.rating || 0);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <main className="flex-1 bg-retro-dark">
      {/* Header */}
      <div className="bg-retro-dark border-b-4 border-retro-green">
        <div className="container py-12">
          {/* Back Button */}
          <Link href="/about" className="inline-flex items-center gap-2 text-retro-cyan hover:text-retro-green transition-colors mb-6">
            <span className="text-sm font-mono">&lt; BACK TO ABOUT</span>
          </Link>

          {/* Category Title */}
          <div className="flex items-center gap-4 mb-4">
            <div className="text-retro-green bg-green-900/30 p-3 border-2 border-retro-green rounded">
              <Icon size={32} />
            </div>
            <div>
              <h1 className="text-retro-green text-3xl md:text-4xl leading-tight">
                {categoryInfo.title}
              </h1>
              <p className="text-retro-green-light text-sm">
                {categoryInfo.subtitle}
              </p>
            </div>
          </div>

          {/* Description */}
          <p className="text-retro-green-light mb-6">
            {categoryInfo.description}
          </p>

          {/* Stats & Sort */}
          <div className="flex items-center justify-between border-t-2 border-green-900 pt-4">
            <div className="text-retro-green-light">
              {reviews?.length || 0} 篇 review
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSortBy('recent')}
                className={`px-3 py-1 text-sm border transition-colors ${
                  sortBy === 'recent'
                    ? 'bg-retro-green text-retro-dark border-retro-green'
                    : 'bg-green-900 text-retro-green-light border-green-900 hover:border-retro-green'
                }`}
              >
                最新
              </button>
              <button
                onClick={() => setSortBy('rating')}
                className={`px-3 py-1 text-sm border transition-colors ${
                  sortBy === 'rating'
                    ? 'bg-retro-green text-retro-dark border-retro-green'
                    : 'bg-green-900 text-retro-green-light border-green-900 hover:border-retro-green'
                }`}
              >
                评分
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="container py-12">
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-retro-green text-xl">加载中...</p>
          </div>
        ) : sortedReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedReviews.map((review) => (
              <Link
                key={review.id}
                href={`/about/${category}/${review.slug}`}
                className="block group"
              >
                <div className="card-retro h-full">
                  {/* Cover Image */}
                  {review.coverImage && (
                    <div className="aspect-video bg-green-900/30 mb-4 overflow-hidden border-2 border-green-900">
                      <img
                        src={review.coverImage}
                        alt={review.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                  )}

                  {/* Title */}
                  <h3 className="text-retro-green text-lg group-hover:text-retro-cyan transition-colors mb-2 line-clamp-2">
                    {review.title}
                  </h3>

                  {/* Rating & Year */}
                  <div className="flex items-center gap-3 text-retro-green-light text-sm mb-3">
                    {review.rating > 0 && (
                      <div className="flex items-center gap-1">
                        <Star size={14} className="text-retro-cyan fill-current" />
                        <span>{review.rating}/10</span>
                      </div>
                    )}
                    {review.year && (
                      <span>{review.year}</span>
                    )}
                  </div>

                  {/* Date */}
                  <div className="flex items-center gap-2 text-retro-green-light text-xs border-t border-green-900 pt-2">
                    <Calendar size={12} />
                    <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-retro-green text-xl mb-4">暂无内容</p>
            <p className="text-retro-green-light">这个类别还没有 review</p>
          </div>
        )}
      </div>
    </main>
  );
}
