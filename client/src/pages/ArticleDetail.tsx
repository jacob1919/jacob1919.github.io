import MarkdownRenderer from "@/components/MarkdownRenderer";
import TableOfContents from "@/components/TableOfContents";
import { getAllPosts, getPostBySlug } from "@/lib/content";
import { usePageTitle } from "@/lib/usePageTitle";
import { extractHeadings } from "@shared/headings";
import { ArrowLeft, ArrowRight, Calendar, Clock, Hash } from "lucide-react";
import { useMemo } from "react";
import { Link, useParams } from "wouter";

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export default function ArticleDetail() {
  const params = useParams<{ slug?: string }>();
  const slug = safeDecode(params.slug || "");

  const post = getPostBySlug(slug);
  const posts = getAllPosts();

  usePageTitle(post ? post.title : "未找到文章", post?.excerpt);

  const hasToc = useMemo(
    () => (post ? extractHeadings(post.content).length >= 2 : false),
    [post]
  );

  if (!post) {
    return (
      <main className="py-20">
        <div className="container max-w-xl">
          <div className="terminal-panel p-10 text-center space-y-4">
            <div className="text-retro-amber text-xs">404</div>
            <h1 className="text-2xl font-bold text-retro-body">未找到该文章</h1>
            <div className="pt-2">
              <Link href="/blog" className="btn-retro text-xs">
                返回文章列表
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const currentIndex = posts.findIndex(p => p.slug === post.slug);
  const prevPost = currentIndex >= 0 ? posts[currentIndex + 1] : null;
  const nextPost = currentIndex > 0 ? posts[currentIndex - 1] : null;

  return (
    <main className="py-10 md:py-14">
      <div className={`container ${hasToc ? "" : "max-w-3xl"}`}>
        <div className="mb-6">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs text-retro-green-light hover:text-retro-green transition-colors"
          >
            <ArrowLeft size={14} />
            <span>返回文章</span>
          </Link>
        </div>

        <header className="terminal-panel p-6 md:p-8 mb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-retro-dim mb-4">
            <span className="inline-flex items-center gap-1.5 text-retro-green">
              <Calendar size={13} />
              {post.date}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={13} />
              {post.readTime} min
            </span>
            {!post.published && (
              <span className="px-1.5 py-0.5 text-[10px] bg-retro-amber/15 border border-retro-amber/40 text-retro-amber font-semibold">
                DRAFT
              </span>
            )}
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-retro-body leading-tight">
            {post.title}
          </h1>

          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-retro-border">
              {post.tags.map(tag => (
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
            <article className="lg:col-span-9 min-w-0 terminal-panel p-6 md:p-10">
              <MarkdownRenderer content={post.content} />
            </article>
            <aside className="hidden lg:block lg:col-span-3 min-w-0">
              <TableOfContents content={post.content} />
            </aside>
          </div>
        ) : (
          <article className="terminal-panel p-6 md:p-10">
            <MarkdownRenderer content={post.content} />
          </article>
        )}

        {(prevPost || nextPost) && (
          <nav
            className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8"
            aria-label="文章翻页"
          >
            {prevPost ? (
              <Link
                href={`/blog/${encodeURIComponent(prevPost.slug)}`}
                className="card-retro group flex flex-col justify-between"
              >
                <span className="text-xs text-retro-dim inline-flex items-center gap-1">
                  <ArrowLeft size={12} />
                  上一篇
                </span>
                <span className="text-sm font-bold text-retro-body group-hover:text-retro-green transition-colors mt-2">
                  {prevPost.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {nextPost ? (
              <Link
                href={`/blog/${encodeURIComponent(nextPost.slug)}`}
                className="card-retro group flex flex-col justify-between md:text-right"
              >
                <span className="text-xs text-retro-dim inline-flex items-center md:justify-end gap-1">
                  下一篇
                  <ArrowRight size={12} />
                </span>
                <span className="text-sm font-bold text-retro-body group-hover:text-retro-green transition-colors mt-2">
                  {nextPost.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        )}
      </div>
    </main>
  );
}
