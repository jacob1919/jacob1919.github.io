import MarkdownRenderer from "@/components/MarkdownRenderer";
import TableOfContents from "@/components/TableOfContents";
import { getReviewBySlug, resolveAssetUrl } from "@/lib/content";
import { usePageTitle } from "@/lib/usePageTitle";
import { extractHeadings } from "@shared/headings";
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
import { useMemo } from "react";
import { Link, useParams } from "wouter";

const categoryMeta = {
  books: { title: "文字", icon: Book },
  movies: { title: "影像", icon: Film },
  music: { title: "音乐", icon: Music },
  games: { title: "游戏", icon: Gamepad2 },
} as const;

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export default function AboutReviewDetail() {
  const { category, slug } = useParams<{ category: string; slug: string }>();
  const decodedSlug = safeDecode(slug || "");
  const review = getReviewBySlug(decodedSlug);

  const isMatched = Boolean(review && review.category === category);
  usePageTitle(
    isMatched && review ? review.title : "未找到内容",
    isMatched ? review?.excerpt : undefined
  );

  const hasToc = useMemo(
    () => (isMatched && review ? extractHeadings(review.content).length >= 2 : false),
    [isMatched, review]
  );

  if (!review || !isMatched) {
    return (
      <main className="py-20">
        <div className="container max-w-xl">
          <div className="terminal-panel p-10 text-center space-y-4">
            <div className="text-retro-amber text-xs">404</div>
            <h1 className="text-2xl font-bold text-retro-body">未找到该记录</h1>
            <div className="pt-2">
              <Link href="/about" className="btn-retro text-xs">
                返回精神世界
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const info = categoryMeta[review.category];
  const Icon = info.icon;

  return (
    <main className="py-10 md:py-14">
      <div className={`container ${hasToc ? "" : "max-w-4xl"}`}>
        <div className="mb-6">
          <Link
            href={`/about/${review.category}`}
            className="inline-flex items-center gap-2 text-xs text-retro-green-light hover:text-retro-green transition-colors"
          >
            <ArrowLeft size={14} />
            <span>返回{info.title}</span>
          </Link>
        </div>

        <header className="terminal-panel p-6 md:p-8 mb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-retro-dim mb-4">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-retro-green/10 border border-retro-green/30 text-retro-green font-semibold">
              <Icon size={12} />
              {info.title}
            </span>

            {review.rating > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-retro-amber/15 border border-retro-amber/40 text-retro-amber font-bold">
                <Star size={12} className="fill-current" />
                {review.rating} / 10
              </span>
            )}

            {(review.creator || review.year) && (
              <>
                <span>·</span>
                <span className="text-retro-body">
                  {[review.creator, review.year].filter(Boolean).join(" · ")}
                </span>
              </>
            )}

            <span>·</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={12} />
              {review.date}
            </span>

            {!review.published && (
              <span className="px-1.5 py-0.5 text-[10px] bg-retro-amber/15 border border-retro-amber/40 text-retro-amber font-semibold">
                DRAFT
              </span>
            )}
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-retro-body leading-tight">
            {review.title}
          </h1>

          {review.coverImage && (
            <div className="mt-6">
              <img
                src={resolveAssetUrl(review.coverImage)}
                alt={review.title}
                className="max-h-80 w-auto border border-retro-border"
              />
            </div>
          )}

          {review.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-retro-border">
              {review.tags.map(tag => (
                <Link
                  key={tag}
                  href={`/tags?tag=${encodeURIComponent(tag)}`}
                  className="tag-pill"
                >
                  <Hash size={11} />
                  <span>{tag}</span>
                </Link>
              ))}
            </div>
          )}
        </header>

        {hasToc ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <article className="lg:col-span-9 terminal-panel p-6 md:p-10">
              <MarkdownRenderer content={review.content} />
            </article>
            <aside className="hidden lg:block lg:col-span-3">
              <TableOfContents content={review.content} />
            </aside>
          </div>
        ) : (
          <article className="terminal-panel p-6 md:p-10">
            <MarkdownRenderer content={review.content} />
          </article>
        )}
      </div>
    </main>
  );
}
