import { ArrowUpRight, Calendar, Clock, Hash } from "lucide-react";
import { Link } from "wouter";

export interface BlogCardProps {
  slug: string;
  title: string;
  excerpt?: string;
  date: string;
  readTime?: number;
  tags: string[];
  published?: boolean;
}

export default function BlogCard({
  slug,
  title,
  excerpt,
  date,
  readTime = 3,
  tags,
  published = true,
}: BlogCardProps) {
  const href = `/blog/${encodeURIComponent(slug)}`;

  return (
    <article className="card-retro flex flex-col justify-between h-full group">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-retro-dim">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={12} className="text-retro-green" />
              {date}
            </span>
            {!published && (
              <span className="px-1.5 py-0.5 text-[10px] bg-retro-amber/15 border border-retro-amber/40 text-retro-amber font-semibold">
                DRAFT
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1">
            <Clock size={12} />
            {readTime} min
          </span>
        </div>

        <Link href={href} className="block">
          <h3 className="text-base md:text-lg font-bold text-retro-body group-hover:text-retro-green transition-colors leading-snug">
            {title}
          </h3>
        </Link>

        {excerpt && (
          <p className="text-xs md:text-sm text-retro-green-light line-clamp-3 leading-relaxed">
            {excerpt}
          </p>
        )}
      </div>

      <div className="pt-4 mt-4 border-t border-retro-border flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map(tag => (
            <Link
              key={tag}
              href={`/tags?tag=${encodeURIComponent(tag)}`}
              className="tag-pill"
            >
              <Hash size={10} />
              <span>{tag}</span>
            </Link>
          ))}
        </div>

        <Link
          href={href}
          className="inline-flex items-center gap-1 text-xs text-retro-green font-medium shrink-0 group-hover:translate-x-0.5 transition-transform"
        >
          <span>阅读</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </article>
  );
}
