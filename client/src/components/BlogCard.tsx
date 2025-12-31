import { ArrowRight, Calendar, Tag } from 'lucide-react';
import { Link } from 'wouter';

/**
 * BlogCard Component - Retro 8-Bit Style
 * Design: Pixel borders, green screen text, hover effects with shadow
 */
export interface BlogCardProps {
  id: string | number;
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
  image?: string;
  slug?: string;
  isFromDb?: boolean;
}

export default function BlogCard({
  id,
  title,
  excerpt,
  date,
  tags,
  image = '/images/article-placeholder.png',
  slug,
  isFromDb = false,
}: BlogCardProps) {
  // Use slug for database articles, id for static articles
  const articleUrl = isFromDb ? `/article/${slug}` : `/blog/${id}`;
  
  return (
    <Link href={articleUrl} className="block group">
      <div className="card-retro overflow-hidden">
        {/* Content */}
        <div className="space-y-3">
          {/* Title */}
          <h3 className="text-retro-green text-base md:text-lg group-hover:text-retro-cyan transition-colors line-clamp-2 leading-tight">
            {title}
          </h3>

          {/* Excerpt */}
          <p className="text-retro-green-light text-sm leading-relaxed line-clamp-2">
            {excerpt}
          </p>

          {/* Meta Information */}
          <div className="flex items-center gap-2 text-xs text-retro-green-light border-t-2 border-green-900 pt-3">
            <Calendar size={14} />
            <span>{new Date(date).toLocaleDateString()}</span>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="
                    inline-flex items-center gap-1 px-2 py-1
                    bg-green-900 text-retro-green-light text-xs
                    border border-green-900
                  "
                >
                  <Tag size={12} />
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Read More Link */}
          <div className="flex items-center gap-2 text-retro-cyan pt-2 group-hover:gap-3 transition-all">
            <span className="text-sm font-mono">READ MORE</span>
            <ArrowRight size={16} />
          </div>
        </div>
      </div>
    </Link>
  );
}
