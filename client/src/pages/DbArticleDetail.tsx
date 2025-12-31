import { useParams } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { trpc } from '@/lib/trpc';
import { Calendar, Clock, User, Tag } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

// 创建自定义主题：覆盖 oneDark 的背景色为背景色
const customOneDark = {
  ...oneDark,
  'pre[class*="language-"]': {
    ...oneDark['pre[class*="language-"]'],
    background: '#0a0e27',
  },
  'code[class*="language-"]': {
    ...oneDark['code[class*="language-"]'],
    background: '#0a0e27',
  },
};

// 带复制按钮的代码块组件
function CodeBlockWithCopy({ children, language, className }: { children: string, language: string, className?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <button
        onClick={handleCopy}
        className="absolute top-1 right-1 z-10 px-1.5 py-0.5 text-xs font-mono text-retro-green bg-retro-dark border border-retro-green rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-retro-green hover:text-retro-dark flex items-center gap-1"
        title={copied ? '已复制' : '复制'}
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        {copied ? '已复制' : '复制'}
      </button>
      <SyntaxHighlighter
        language={language}
        style={customOneDark}
        showLineNumbers
        className={className}
        customStyle={{
          background: '#0a0e27',
          border: '2px solid #00ff41',
          borderRadius: '4px',
          margin: '0.25em 0',
          padding: '0.5rem 1rem 0.5rem 0.75rem',
        }}
        lineNumberStyle={{
          color: '#00ff88',
          fontFamily: "'Maple Mono', 'Fira Code', 'Consolas', monospace",
          fontSize: '1rem',
          lineHeight: '1.6',
          paddingRight: '1rem',
          textAlign: 'right',
          userSelect: 'none',
        }}
        codeStyle={{
          fontFamily: "'Maple Mono', 'Fira Code', 'Consolas', monospace",
          fontSize: '1rem',
          lineHeight: '1.6',
          color: '#00ff41',
        }}
      >
        {children.replace(/\n$/, '')}
      </SyntaxHighlighter>
    </div>
  );
}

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
        <div className="container py-12">
          {/* Back Button */}
          <a href="/blog" className="inline-flex items-center gap-2 text-retro-cyan hover:text-retro-green transition-colors mb-6">
            <span className="text-sm font-mono">&lt; BACK TO BLOG</span>
          </a>

          {/* Article Title */}
          <h1 className="text-retro-green text-3xl md:text-4xl mb-6 leading-tight">
            {article.title}
          </h1>

          {/* Article Metadata */}
          <div className="flex flex-wrap gap-6 text-base text-retro-green-light border-t-2 border-green-900 pt-6">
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
                  className="inline-flex items-center gap-1 px-3 py-1 bg-green-900 text-retro-green-light text-base border border-green-900 hover:border-retro-green transition-colors"
                >
                  <Tag size={14} />
                  {tag}
                </a>
              ))}
            </div>
          )}

          {/* Markdown Content */}
          <article className="prose prose-invert prose-green max-w-none">
            <div className="retro-markdown">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  a: ({ href, children, ...props }) => (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-retro-green hover:underline"
                      {...props}
                    >
                      {children}
                    </a>
                  ),
                  img: ({ src, alt, ...props }) => (
                    <img
                      src={src}
                      alt={alt || '图片'}
                      className="max-w-full h-auto rounded my-4"
                      loading="lazy"
                      {...props}
                    />
                  ),
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    const language = match ? match[1] : '';

                    // 内联代码
                    if (inline || !language) {
                      return (
                        <code className="inline-code" {...props}>
                          {children}
                        </code>
                      );
                    }

                    // 代码块使用带复制按钮的组件
                    return (
                      <CodeBlockWithCopy
                        language={language}
                        className={className}
                      >
                        {String(children).replace(/\n$/, '')}
                      </CodeBlockWithCopy>
                    );
                  },
                }}
              >
                {article.content || ''}
              </ReactMarkdown>
            </div>
          </article>
        </div>
      </div>

      {/* Navigation */}
      <div className="border-t-4 border-retro-green bg-retro-dark">
        <div className="container py-12">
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
