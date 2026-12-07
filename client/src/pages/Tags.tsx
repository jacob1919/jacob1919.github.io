import BlogCard from "@/components/BlogCard";
import { getAllPosts, getAllReviews } from "@/lib/content";
import { usePageTitle } from "@/lib/usePageTitle";
import {
  Book,
  Film,
  Gamepad2,
  Hash,
  Music,
  Star,
  Tag,
} from "lucide-react";
import { useMemo } from "react";
import { Link, useLocation, useSearch } from "wouter";

const categoryMeta = {
  books: { label: "文字", icon: Book },
  movies: { label: "影像", icon: Film },
  music: { label: "音乐", icon: Music },
  games: { label: "游戏", icon: Gamepad2 },
} as const;

export default function Tags() {
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  const posts = getAllPosts();
  const reviews = getAllReviews();

  const selectedTag = useMemo(() => {
    const params = new URLSearchParams(searchString);
    const raw = params.get("tag");
    return raw ? raw.trim() : null;
  }, [searchString]);

  usePageTitle(selectedTag ? `#${selectedTag} · 标签` : "标签");

  const tagStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const tag of post.tags) {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
    for (const review of reviews) {
      for (const tag of review.tags) {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  }, [posts, reviews]);

  const filteredPosts = useMemo(
    () =>
      selectedTag
        ? posts.filter(p =>
            p.tags.some(t => t.toLowerCase() === selectedTag.toLowerCase())
          )
        : posts,
    [posts, selectedTag]
  );

  const filteredReviews = useMemo(
    () =>
      selectedTag
        ? reviews.filter(r =>
            r.tags.some(t => t.toLowerCase() === selectedTag.toLowerCase())
          )
        : reviews,
    [reviews, selectedTag]
  );

  const selectTag = (tag: string | null) => {
    if (!tag || tag.toLowerCase() === selectedTag?.toLowerCase()) {
      setLocation("/tags");
    } else {
      setLocation(`/tags?tag=${encodeURIComponent(tag)}`);
    }
  };

  const totalMatches = filteredPosts.length + filteredReviews.length;

  return (
    <main className="py-10 md:py-14">
      <div className="container">
        <div className="terminal-panel p-6 md:p-8 mb-8">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-2xl md:text-3xl font-bold text-retro-body">
              标签
            </h1>
            <span className="text-xs text-retro-dim">
              {tagStats.length} 个标签
            </span>
          </div>

          <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-retro-border">
            <button
              type="button"
              onClick={() => setLocation("/tags")}
              className={`px-3 py-1.5 text-xs border transition-colors ${
                !selectedTag
                  ? "border-retro-green bg-retro-green text-[#08120d] font-semibold"
                  : "border-retro-border text-retro-green-light hover:border-retro-green"
              }`}
            >
              全部 ({posts.length + reviews.length})
            </button>
            {tagStats.map(({ tag, count }) => (
              <button
                key={tag}
                type="button"
                onClick={() => selectTag(tag)}
                className={`px-3 py-1.5 text-xs border transition-colors inline-flex items-center gap-1.5 ${
                  selectedTag?.toLowerCase() === tag.toLowerCase()
                    ? "border-retro-green bg-retro-green text-[#08120d] font-semibold"
                    : "border-retro-border text-retro-green-light hover:border-retro-green"
                }`}
              >
                <Hash size={12} />
                <span>{tag}</span>
                <span className="opacity-70">({count})</span>
              </button>
            ))}
          </div>
        </div>

        {selectedTag && (
          <div className="flex items-center justify-between mb-6 px-1">
            <div className="flex items-center gap-2 text-sm text-retro-body">
              <Tag size={15} className="text-retro-green" />
              <span>
                <strong className="text-retro-green">#{selectedTag}</strong> (
                {totalMatches})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLocation("/tags")}
              className="text-xs text-retro-dim hover:text-retro-green"
            >
              清除筛选
            </button>
          </div>
        )}

        {totalMatches === 0 ? (
          <div className="terminal-panel p-12 text-center space-y-4">
            <p className="text-sm text-retro-green-light">
              该标签下暂无匹配内容
            </p>
            <button
              type="button"
              onClick={() => setLocation("/tags")}
              className="btn-retro-outline text-xs"
            >
              查看全部
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {filteredPosts.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-sm font-semibold text-retro-dim">
                  文章 ({filteredPosts.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredPosts.map(post => (
                    <BlogCard
                      key={post.slug}
                      slug={post.slug}
                      title={post.title}
                      excerpt={post.excerpt}
                      date={post.date}
                      readTime={post.readTime}
                      tags={post.tags}
                      published={post.published}
                    />
                  ))}
                </div>
              </section>
            )}

            {filteredReviews.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-sm font-semibold text-retro-dim">
                  精神世界 ({filteredReviews.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredReviews.map(review => {
                    const meta =
                      categoryMeta[review.category] || categoryMeta.books;
                    const Icon = meta.icon;
                    return (
                      <Link
                        key={review.slug}
                        href={`/about/${review.category}/${encodeURIComponent(review.slug)}`}
                        className="card-retro flex flex-col justify-between group"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1.5 text-retro-green-light">
                              <Icon size={13} className="text-retro-green" />
                              <span>{meta.label}</span>
                            </span>
                            {review.rating > 0 && (
                              <span className="inline-flex items-center gap-1 text-retro-amber font-semibold">
                                <Star size={12} className="fill-current" />
                                {review.rating}/10
                              </span>
                            )}
                          </div>

                          <h3 className="text-base md:text-lg font-bold text-retro-body group-hover:text-retro-green transition-colors">
                            {review.title}
                          </h3>

                          {(review.creator || review.year) && (
                            <div className="text-xs text-retro-dim">
                              {[review.creator, review.year]
                                .filter(Boolean)
                                .join(" · ")}
                            </div>
                          )}

                          <p className="text-xs md:text-sm text-retro-green-light line-clamp-2 leading-relaxed">
                            {review.excerpt}
                          </p>
                        </div>

                        <div className="pt-3 mt-4 border-t border-retro-border flex items-center justify-between text-xs text-retro-dim">
                          <span>{review.date}</span>
                          <span className="text-retro-green">阅读 →</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
