import { getAllPosts, getAllReviews, searchContent } from "@/lib/content";
import { usePageTitle } from "@/lib/usePageTitle";
import { ArrowUpRight, Calendar, Hash, Search, Star } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";

const categoryLabels = {
  books: "文字",
  movies: "影像",
  music: "音乐",
  games: "游戏",
} as const;

export default function SearchPage() {
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  const posts = getAllPosts();
  const reviews = getAllReviews();

  const urlQuery = useMemo(() => {
    const params = new URLSearchParams(searchString);
    return params.get("q") || "";
  }, [searchString]);

  const [query, setQuery] = useState(urlQuery);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  usePageTitle(query.trim() ? `检索：${query.trim()}` : "检索");

  const results = useMemo(
    () => searchContent(query, posts, reviews),
    [query, posts, reviews]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setLocation(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <main className="py-10 md:py-14">
      <div className="container max-w-4xl">
        <div className="terminal-panel p-6 md:p-8 mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-retro-body mb-5">
            检索
          </h1>

          <form onSubmit={handleSubmit} className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-retro-green"
            />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="输入关键词..."
              autoFocus
              className="w-full pl-11 pr-4 py-3 text-sm bg-retro-dark border border-retro-border text-retro-body placeholder:text-retro-dim"
            />
          </form>

          {query.trim() && (
            <div className="mt-3 text-xs text-retro-dim">
              共 {results.length} 条结果
            </div>
          )}
        </div>

        {!query.trim() ? null : results.length === 0 ? (
          <div className="terminal-panel p-10 text-center text-sm text-retro-green-light">
            未找到包含 “<span className="text-retro-amber">{query}</span>” 的内容
          </div>
        ) : (
          <div className="space-y-4">
            {results.map(item => (
              <Link
                key={`${item.kind}-${item.slug}`}
                href={item.href}
                className="card-retro block group"
              >
                <div className="flex items-center gap-2.5 mb-2 text-xs">
                  <span
                    className={`px-2 py-0.5 font-semibold ${
                      item.kind === "post"
                        ? "bg-retro-green/15 text-retro-green border border-retro-green/30"
                        : "bg-retro-amber/15 text-retro-amber border border-retro-amber/30"
                    }`}
                  >
                    {item.kind === "post"
                      ? "文章"
                      : item.category
                        ? categoryLabels[item.category]
                        : "测评"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-retro-dim">
                    <Calendar size={12} />
                    {item.date}
                  </span>
                  {item.rating && item.rating > 0 ? (
                    <span className="inline-flex items-center gap-1 text-retro-amber">
                      <Star size={12} className="fill-current" />
                      {item.rating}/10
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-lg font-bold text-retro-body group-hover:text-retro-green transition-colors">
                    {item.title}
                  </h2>
                  <ArrowUpRight
                    size={16}
                    className="text-retro-green shrink-0"
                  />
                </div>

                <p className="text-xs md:text-sm text-retro-green-light mt-2 line-clamp-2">
                  {item.excerpt}
                </p>

                {item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {item.tags.map(t => (
                      <span key={t} className="tag-pill">
                        <Hash size={10} />
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
