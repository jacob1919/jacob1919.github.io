import { getAllPosts } from "@/lib/content";
import { usePageTitle } from "@/lib/usePageTitle";
import { ArrowUpRight, Calendar, Clock, Hash } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";

export default function Blog() {
  usePageTitle("文章");

  const posts = getAllPosts();
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const allTags = useMemo(
    () => Array.from(new Set(posts.flatMap(post => post.tags))).sort(),
    [posts]
  );

  const filteredPosts = selectedTag
    ? posts.filter(p =>
        p.tags.some(t => t.toLowerCase() === selectedTag.toLowerCase())
      )
    : posts;

  return (
    <main className="py-10 md:py-14">
      <div className="container">
        <div className="terminal-panel p-6 md:p-8 mb-8">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-2xl md:text-3xl font-bold text-retro-body">
              文章
            </h1>
            <span className="text-xs text-retro-dim">
              共 {posts.length} 篇
            </span>
          </div>

          {allTags.length > 0 && (
            <div className="mt-5 pt-5 border-t border-retro-border flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className={`px-2.5 py-1 text-xs border transition-colors ${
                  selectedTag === null
                    ? "border-retro-green bg-retro-green text-retro-green-fg font-semibold"
                    : "border-retro-border text-retro-green-light hover:border-retro-green"
                }`}
              >
                全部 ({posts.length})
              </button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setSelectedTag(selectedTag === tag ? null : tag)
                  }
                  className={`px-2.5 py-1 text-xs border transition-colors inline-flex items-center gap-1 ${
                    selectedTag === tag
                      ? "border-retro-green bg-retro-green text-retro-green-fg font-semibold"
                      : "border-retro-border text-retro-green-light hover:border-retro-green"
                  }`}
                >
                  <Hash size={11} />
                  <span>{tag}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {filteredPosts.length === 0 ? (
          <div className="terminal-panel p-12 text-center space-y-4">
            <p className="text-retro-green-light text-sm">没有匹配的文章</p>
            {selectedTag && (
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className="btn-retro-outline text-xs"
              >
                清除筛选
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPosts.map(post => {
              const href = `/blog/${encodeURIComponent(post.slug)}`;
              return (
                <article
                  key={post.slug}
                  className="card-retro group flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-retro-dim">
                      <span className="inline-flex items-center gap-1.5 text-retro-green">
                        <Calendar size={12} />
                        {post.date}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} />
                        {post.readTime} min
                      </span>
                      {!post.published && (
                        <span className="px-1.5 py-0.5 text-[10px] bg-retro-amber/15 border border-retro-amber/40 text-retro-amber font-semibold">
                          DRAFT
                        </span>
                      )}
                    </div>

                    <Link href={href} className="block">
                      <h2 className="text-lg md:text-xl font-bold text-retro-body group-hover:text-retro-green transition-colors">
                        {post.title}
                      </h2>
                    </Link>

                    {post.excerpt && (
                      <p className="text-xs md:text-sm text-retro-green-light line-clamp-2 leading-relaxed">
                        {post.excerpt}
                      </p>
                    )}

                    {post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {post.tags.map(tag => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setSelectedTag(tag)}
                            className="tag-pill"
                          >
                            <Hash size={10} />
                            <span>{tag}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <Link
                    href={href}
                    className="btn-retro-outline text-xs shrink-0 self-start md:self-center"
                  >
                    <span>阅读</span>
                    <ArrowUpRight size={14} />
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
