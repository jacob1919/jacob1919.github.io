import { useParams } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Link } from 'wouter';
import { Book, Film, Music, Gamepad2, Star, Calendar, ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// 自定义主题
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

// 代码块组件
function CodeBlock({ language, children }: { children: string; language: string }) {
  return (
    <SyntaxHighlighter
      language={language}
      style={customOneDark}
      showLineNumbers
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
        paddingRight: '1rem',
        textAlign: 'right',
      }}
      codeStyle={{
        fontFamily: "'Maple Mono', 'Fira Code', 'Consolas', monospace",
        fontSize: '1rem',
        color: '#00ff41',
      }}
    >
      {String(children).replace(/\n$/, '')}
    </SyntaxHighlighter>
  );
}

/**
 * About Review Detail Page
 */
export default function AboutReviewDetail() {
  const { category, slug } = useParams<{ category: string; slug: string }>();

  const { data: review, isLoading, error } = trpc.reviews.getBySlug.useQuery(
    { slug: slug || '' },
    { enabled: !!slug }
  );

  const categoryInfo = {
    books: { title: '文字', icon: Book },
    movies: { title: '视频', icon: Film },
    music: { title: '音乐', icon: Music },
    games: { title: '游戏', icon: Gamepad2 },
  }[category as keyof typeof categoryInfo] || {
    title: category,
    icon: Book,
  };

  const Icon = categoryInfo.icon;

  if (isLoading) {
    return (
      <main className="flex-1 bg-retro-dark flex items-center justify-center">
        <div className="text-retro-green text-xl">加载中...</div>
      </main>
    );
  }

  if (error || !review) {
    return (
      <main className="flex-1 bg-retro-dark flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-retro-green text-4xl mb-4">404</h1>
          <p className="text-retro-green-light mb-8">Review 未找到</p>
          <Link href="/about" className="btn-retro inline-block">
            返回 About
          </Link>
        </div>
      </main>
    );
  }

  const tags = typeof review.tags === 'string' ? JSON.parse(review.tags) : (review.tags || []);

  return (
    <main className="flex-1 bg-retro-dark">
      {/* Header */}
      <div className="bg-retro-dark border-b-4 border-retro-green">
        <div className="container py-12">
          {/* Back Button */}
          <Link
            href={`/about/${category}`}
            className="inline-flex items-center gap-2 text-retro-cyan hover:text-retro-green transition-colors mb-6"
          >
            <ArrowLeft size={16} />
            <span className="text-sm font-mono">BACK TO {categoryInfo.title.toUpperCase()}</span>
          </Link>

          {/* Category Badge */}
          <div className="flex items-center gap-2 mb-4">
            <Icon size={20} className="text-retro-green" />
            <span className="text-retro-green-light text-sm">{categoryInfo.title}</span>
          </div>

          {/* Title */}
          <h1 className="text-retro-green text-3xl md:text-4xl mb-6 leading-tight">
            {review.title}
          </h1>

          {/* Meta */}
          <div className="flex flex-wrap gap-6 text-retro-green-light border-t-2 border-green-900 pt-4">
            {review.rating > 0 && (
              <div className="flex items-center gap-2">
                <Star size={16} className="text-retro-cyan fill-current" />
                <span className="text-retro-cyan font-bold">{review.rating}/10</span>
              </div>
            )}
            {review.year && (
              <div className="flex items-center gap-2">
                <span>{review.year}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>{new Date(review.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cover Image */}
      {review.coverImage && review.coverImage !== '/images/review-placeholder.png' && (
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <img
              src={review.coverImage}
              alt={review.title}
              className="w-full border-2 border-retro-green"
            />
          </div>
        </div>
      )}

      {/* Content */}
      <div className="container py-12">
        <div className="max-w-4xl mx-auto">
          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {tags.map((tag: string) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-green-900 text-retro-green-light text-base border border-green-900"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Markdown Content */}
          <article className="retro-markdown">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ node, inline, className, children, ...props }: any) {
                  const match = /language-(\w+)/.exec(className || '');
                  const language = match ? match[1] : '';

                  if (inline || !language) {
                    return (
                      <code className="inline-code" {...props}>
                        {children}
                      </code>
                    );
                  }

                  return <CodeBlock language={language}>{String(children)}</CodeBlock>;
                },
              }}
            >
              {review.content || ''}
            </ReactMarkdown>
          </article>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t-4 border-retro-green bg-retro-dark">
        <div className="container py-12">
          <div className="text-center">
            <Link href={`/about/${category}`} className="btn-retro">
              返回 {categoryInfo.title}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
