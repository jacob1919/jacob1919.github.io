import BlogCard from "@/components/BlogCard";
import { getCategoryUI } from "@/lib/categories";
import {
  getAllPosts,
  getAllReviews,
  getCurrentStatus,
  getSiteConfig,
} from "@/lib/content";
import { usePageTitle } from "@/lib/usePageTitle";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Disc3,
  Gamepad2,
  Star,
} from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  usePageTitle();

  const site = getSiteConfig();
  const currentStatus = getCurrentStatus();
  const posts = getAllPosts();
  const reviews = getAllReviews();

  const recentPostsLimit = site.home?.recentPosts ?? 6;
  const recentReviewsLimit = site.home?.recentReviews ?? 4;

  const recentPosts = posts.slice(0, recentPostsLimit);
  const recentReviews = reviews.slice(0, recentReviewsLimit);

  const statusItems = [
    {
      key: "reading" as const,
      label: "在读",
      value: currentStatus?.reading,
      icon: BookOpen,
      color: "text-retro-green",
    },
    {
      key: "playing" as const,
      label: "在玩",
      value: currentStatus?.playing,
      icon: Gamepad2,
      color: "text-retro-amber",
    },
    {
      key: "listening" as const,
      label: "在听",
      value: currentStatus?.listening,
      icon: Disc3,
      color: "text-retro-cyan",
    },
    {
      key: "focus" as const,
      label: "关注",
      value: currentStatus?.focus,
      icon: Compass,
      color: "text-retro-green",
    },
  ].filter(item => Boolean(item.value?.trim()));

  return (
    <main className="w-full">
      {statusItems.length > 0 && (
        <section className="border-b border-retro-border py-6">
          <div className="container">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {statusItems.map(item => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.key}
                    href={`/status?track=${item.key}`}
                    title="查看状态迁移图"
                    className="flex items-start gap-2.5 px-3.5 py-2.5 bg-retro-surface border border-retro-border hover:border-retro-green/50 transition-colors"
                  >
                    <Icon size={15} className={`${item.color} mt-0.5 shrink-0`} />
                    <div className="min-w-0">
                      <div className="text-[11px] text-retro-dim">
                        {item.label}
                      </div>
                      <div className="text-xs text-retro-body truncate font-medium mt-0.5">
                        {item.value}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="py-10 md:py-14 border-b border-retro-border">
        <div className="container">
          <div className="flex items-center justify-between mb-6 gap-4">
            <h1 className="text-xl md:text-2xl font-bold text-retro-body">
              最新文章
            </h1>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs text-retro-green-light hover:text-retro-green transition-colors"
            >
              <span>全部 ({posts.length})</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {recentPosts.length === 0 ? (
            <div className="terminal-panel p-10 text-center text-sm text-retro-dim">
              暂无文章
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recentPosts.map(post => (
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
          )}
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="container">
          <div className="flex items-center justify-between mb-6 gap-4">
            <h2 className="text-xl md:text-2xl font-bold text-retro-body">
              精神世界
            </h2>
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 text-xs text-retro-green-light hover:text-retro-green transition-colors"
            >
              <span>全部 ({reviews.length})</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {recentReviews.length === 0 ? (
            <div className="terminal-panel p-10 text-center text-sm text-retro-dim">
              暂无记录
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {recentReviews.map(review => {
                const meta = getCategoryUI(review.category);
                const Icon = meta.Icon;
                return (
                  <Link
                    key={review.slug}
                    href={`/about/${encodeURIComponent(review.category)}/${encodeURIComponent(review.slug)}`}
                    className="card-retro flex flex-col justify-between group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 text-retro-green-light">
                          <Icon size={13} className="text-retro-green" />
                          <span>{meta.title}</span>
                        </span>
                        {review.rating > 0 && (
                          <span className="inline-flex items-center gap-1 text-retro-amber font-semibold">
                            <Star size={12} className="fill-current" />
                            {review.rating}/10
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-retro-body group-hover:text-retro-green transition-colors line-clamp-2">
                        {review.title}
                      </h3>

                      {(review.creator || review.year) && (
                        <div className="text-xs text-retro-dim">
                          {[review.creator, review.year]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                      )}

                      <p className="text-xs text-retro-green-light line-clamp-3 leading-relaxed">
                        {review.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 mt-4 border-t border-retro-border flex items-center justify-between text-[11px] text-retro-dim">
                      <span>{review.date}</span>
                      <span className="text-retro-green group-hover:translate-x-0.5 transition-transform">
                        阅读 →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
