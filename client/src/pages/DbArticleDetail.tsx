import { useParams } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { trpc } from '@/lib/trpc';
import { Calendar, Clock, User, Tag } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * Database Article Detail Page - Retro 8-Bit Style
 * Design: Display article content from database with markdown rendering
 */
export default function DbArticleDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();
  
  const { data: article, isLoading, error } = trpc.articles.getBySlug.useQuery(
    { slug: slug || '' },
    { enabled: !!slug }
  );

  if (isLoading) {
    return (
      <main className="flex-1 bg-retro-dark flex items-center justify-center">
        <div className="text-retro-green text-xl font-mono">
          {language === 'zh' ? '加载中...' : 'Loading...'}
        </div>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main className="flex-1 bg-retro-dark flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-retro-green text-4xl mb-4">404</h1>
          <p className="text-retro-green-light">
            {language === 'zh' ? '文章未找到' : 'Article not found'}
          </p>
          <a href="/blog" className="btn-retro mt-8 inline-block">
            {language === 'zh' ? '返回博客列表' : 'Back to Blog'}
          </a>
        </div>
      </main>
    );
  }

  const tags = typeof article.tags === 'string' ? JSON.parse(article.tags) : article.tags || [];

  return (
    <main className="flex-1 bg-retro-dark">
      {/* Article Header */}
      <div className="bg-retro-dark border-b-4 border-retro-green">
        <div className="container py-8" style={{height: '80px'}}>
          {/* Back Button */}
          <a href="/blog" className="inline-flex items-center gap-2 text-retro-cyan hover:text-retro-green transition-colors mb-6" style={{marginTop: '-43px', height: '15px'}}>
            <span className="text-sm font-mono" style={{marginTop: '-54px', height: '22px', textAlign: 'left', fontSize: '15px', marginBottom: '-3px'}}>&lt; BACK TO BLOG</span>
          </a>

          {/* Article Title */}
          <h1 className="text-retro-green text-4xl md:text-5xl mb-6 leading-tight" style={{fontSize: '20px', marginTop: '-39px', marginRight: '11px', marginLeft: '22px'}}>
            {article.title}
          </h1>

          {/* Article Metadata */}
          <div className="flex flex-wrap gap-6 text-sm text-retro-green-light border-t-2 border-green-900 pt-6" style={{marginTop: '-55px', paddingLeft: '25px'}}>
            {/* Author */}
            <div className="flex items-center gap-2">
              <User size={16} />
              <span className="font-mono">{article.author}</span>
            </div>

            {/* Date */}
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span className="font-mono">
                {article.date ? new Date(article.date).toLocaleDateString() : ''}
              </span>
            </div>

            {/* Read Time */}
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span className="font-mono">{article.readTime} min read</span>
            </div>
          </div>
        </div>
      </div>

      {/* Article Content */}
      <div className="container py-12">
        <div className="max-w-4xl mx-auto">
          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {tags.map((tag: string) => (
                <a
                  key={tag}
                  href={`/tags?tag=${encodeURIComponent(tag)}`}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-green-900 text-retro-green-light text-sm border border-green-900 hover:border-retro-green transition-colors"
                >
                  <Tag size={14} />
                  {tag}
                </a>
              ))}
            </div>
          )}

          {/* Markdown Content */}
          <article className="prose prose-invert prose-green max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="text-retro-green text-3xl mb-6 mt-8 font-mono">{children}</h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-retro-green text-2xl mb-4 mt-6 font-mono">{children}</h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-retro-cyan text-xl mb-3 mt-4 font-mono">{children}</h3>
                ),
                p: ({ children }) => (
                  <p className="text-retro-green-light mb-4 leading-relaxed">{children}</p>
                ),
                code: ({ className, children }) => {
                  const isInline = !className;
                  if (isInline) {
                    return (
                      <code className="bg-green-900 text-retro-cyan px-1 py-0.5 rounded font-mono text-sm">
                        {children}
                      </code>
                    );
                  }
                  return (
                    <code className="block bg-green-900 text-retro-green p-4 rounded border-2 border-retro-green overflow-x-auto font-mono text-sm">
                      {children}
                    </code>
                  );
                },
                pre: ({ children }) => (
                  <pre className="bg-green-900 p-4 rounded border-2 border-retro-green overflow-x-auto mb-4">
                    {children}
                  </pre>
                ),
                ul: ({ children }) => (
                  <ul className="text-retro-green-light list-disc list-inside mb-4 space-y-2">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="text-retro-green-light list-decimal list-inside mb-4 space-y-2">{children}</ol>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-retro-cyan pl-4 italic text-retro-green-light my-4">
                    {children}
                  </blockquote>
                ),
                a: ({ href, children }) => (
                  <a href={href} className="text-retro-cyan hover:text-retro-green underline">
                    {children}
                  </a>
                ),
              }}
            >
              {article.content || ''}
            </ReactMarkdown>
          </article>
        </div>
      </div>

      {/* Navigation */}
      <div className="border-t-4 border-retro-green bg-retro-dark">
        <div className="container py-12" style={{paddingTop: '29px', paddingBottom: '25px'}}>
          <div className="text-center">
            <a href="/blog" className="btn-retro">
              {language === 'zh' ? '返回博客列表' : 'Back to Blog'}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
