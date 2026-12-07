import { getAllReviews, isValidReviewCategory } from "@/lib/content";
import { usePageTitle } from "@/lib/usePageTitle";
import {
  ArrowLeft,
  Book,
  Calendar,
  Film,
  Gamepad2,
  Hash,
  Music,
  Star,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "wouter";
import NotFound from "./NotFound";

const categoryInfoMap = {
  books: {
    title: "文字",
    icon: Book,
    description: "书籍、长文与非虚构写作",
  },
  movies: {
    title: "影像",
    icon: Film,
    description: "电影、剧集、动画与纪录片",
  },
  music: {
    title: "音乐",
    icon: Music,
    description: "专辑、器乐与声音收藏",
  },
  games: {
    title: "游戏",
    icon: Gamepad2,
    description: "CRPG、独立游戏与交互叙事",
  },
} as const;

export default function AboutCategory() {
  const { category } = useParams<{ category: string }>();
  const valid = isValidReviewCategory(category);
  const [sortBy, setSortBy] = useState<"recent" | "rating">("recent");

  const info = valid ? categoryInfoMap[category] : null;
  usePageTitle(info ? `${info.title} · 精神世界` : "404");

  const reviews = useMemo(
    () => (valid ? getAllReviews(category) : []),
    [valid, category]
  );

  const sortedReviews = useMemo(() => {
    return [...reviews].sort((a, b) => {
      if (sortBy === "rating") {
        return (b.rating || 0) - (a.rating || 0) || b.date.localeCompare(a.date);
      }
      return b.date.localeCompare(a.date);
    });
  }, [reviews, sortBy]);

  if (!valid || !info) {
    return <NotFound />;
  }

  const Icon = info.icon;

  return (
    <main className="py-10 md:py-14">
      <div className="container">
        <div className="mb-6">
          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-xs text-retro-green-light hover:text-retro-green transition-colors"
          >
            <ArrowLeft size={14} />
            <span>返回精神世界</span>
          </Link>
        </div>

        <div className="terminal-panel p-6 md:p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 border border-retro-green/40 bg-retro-green/10 text-retro-green">
                <Icon size={24} />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-retro-body">
                  {info.title}
                </h1>
                <p className="text-xs md:text-sm text-retro-green-light mt-1">
                  {info.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSortBy("recent")}
                className={`px-3 py-1 border transition-colors ${
                  sortBy === "recent"
                    ? "border-retro-green bg-retro-green text-[#08120d] font-semibold"
                    : "border-retro-border text-retro-green-light hover:border-retro-green"
                }`}
              >
                最新
              </button>
              <button
                type="button"
                onClick={() => setSortBy("rating")}
                className={`px-3 py-1 border transition-colors ${
                  sortBy === "rating"
                    ? "border-retro-green bg-retro-green text-[#08120d] font-semibold"
                    : "border-retro-border text-retro-green-light hover:border-retro-green"
                }`}
              >
                评分
              </button>
            </div>
          </div>
        </div>

        {sortedReviews.length === 0 ? (
          <div className="terminal-panel p-12 text-center text-sm text-retro-dim">
            暂无收录作品
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sortedReviews.map(review => (
              <Link
                key={review.slug}
                href={`/about/${category}/${encodeURIComponent(review.slug)}`}
                className="card-retro group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-retro-dim">
                        <Calendar size={12} className="text-retro-green" />
                        {review.date}
                      </span>
                      {!review.published && (
                        <span className="px-1.5 py-0.5 text-[10px] bg-retro-amber/15 border border-retro-amber/40 text-retro-amber font-semibold">
                          DRAFT
                        </span>
                      )}
                    </div>
                    {review.rating > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-retro-amber/15 border border-retro-amber/30 text-retro-amber font-bold">
                        <Star size={12} className="fill-current" />
                        {review.rating} / 10
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg md:text-xl font-bold text-retro-body group-hover:text-retro-green transition-colors">
                    {review.title}
                  </h2>

                  {(review.creator || review.year) && (
                    <div className="text-xs text-retro-dim">
                      {[review.creator, review.year].filter(Boolean).join(" · ")}
                    </div>
                  )}

                  <p className="text-xs md:text-sm text-retro-green-light line-clamp-3 leading-relaxed">
                    {review.excerpt}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-retro-border flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {review.tags.map(tag => (
                      <span key={tag} className="tag-pill">
                        <Hash size={10} />
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs text-retro-green font-medium shrink-0">
                    阅读 →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
