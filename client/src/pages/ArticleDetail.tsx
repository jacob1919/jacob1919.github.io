import { ArrowLeft, Calendar, Clock, Tag } from 'lucide-react';
import { useParams } from 'wouter';
import { getArticleById } from '@/lib/articles';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import TableOfContents from '@/components/TableOfContents';

/**
 * Article Detail Page - Retro 8-Bit Style
 * Design: Full article content with metadata, navigation, and related articles
 */
export default function ArticleDetail() {
  const params = useParams();
  const articleId = params.id as string;
  const article = getArticleById(articleId);

  if (!article) {
    return (
      <main className="flex-1 bg-retro-dark">
        <div className="container py-16">
          <div className="text-center space-y-6">
            <h1 className="text-retro-green text-4xl">404 - ARTICLE NOT FOUND</h1>
            <p className="text-retro-green-light text-lg">
              The article you're looking for doesn't exist in our database.
            </p>
            <a href="/" className="btn-retro inline-block">
              &lt; BACK TO HOME
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-retro-dark">
      {/* Article Header */}
      <div className="bg-retro-dark border-b-4 border-retro-green">
        <div className="container py-8" style={{height: '80px'}}>
          {/* Back Button */}
          <a href="/" className="inline-flex items-center gap-2 text-retro-cyan hover:text-retro-green transition-colors mb-6" style={{paddingTop: '0px', marginTop: '-43px', height: '15px'}}>

            <span className="text-sm font-mono" style={{marginTop: '-54px', height: '22px', fontSize: '15px', marginBottom: '-3px', textAlign: 'left'}}>&lt; BACK TO HOME</span>
          </a>

          {/* Article Title */}
          <h1 className="text-retro-green text-4xl md:text-5xl mb-6 leading-tight" style={{fontSize: '20px', marginTop: '-39px', marginRight: '11px', marginLeft: '22px'}}>
            {article.title}
          </h1>

          {/* Article Metadata */}
          <div className="flex flex-wrap gap-6 text-sm text-retro-green-light border-t-2 border-green-900 pt-6" style={{marginTop: '-55px', paddingLeft: '25px'}}>
            {/* Author */}
            <div className="flex items-center gap-2">
              <span className="font-mono">BY:</span>
              <span>{article.author}</span>
            </div>

            {/* Date */}
            <div className="flex items-center gap-2">
              <Calendar size={14} />
              <span>{new Date(article.date).toLocaleDateString()}</span>
            </div>

            {/* Read Time */}
            <div className="flex items-center gap-2">
              <Clock size={14} />
              <span>{article.readTime} MIN READ</span>
            </div>
          </div>
        </div>
      </div>


      {/* Article Content */}
      <div className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <article data-article-id={articleId} className="prose prose-invert max-w-none">
              <MarkdownRenderer content={article.content} />
            </article>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            {/* Table of Contents */}
            <TableOfContents articleId={articleId} />

            {/* Article Info Card */}
            <div className="card-retro space-y-4 sticky top-24">
              <h3 className="text-retro-green text-lg border-b-2 border-retro-green pb-3">
                ARTICLE INFO
              </h3>

              <div className="space-y-3 text-sm text-retro-green-light">
                <div>
                  <p className="font-mono text-retro-green mb-1">PUBLISHED</p>
                  <p>{new Date(article.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}</p>
                </div>

                <div>
                  <p className="font-mono text-retro-green mb-1">READ TIME</p>
                  <p>{article.readTime} minutes</p>
                </div>

                <div>
                  <p className="font-mono text-retro-green mb-1">CATEGORY</p>
                  <p>{article.tags[0] || 'General'}</p>
                </div>
              </div>

              {/* Share Section */}
              <div className="pt-4 border-t-2 border-green-900">
                <p className="text-retro-green font-mono mb-3">SHARE THIS:</p>
                <div className="flex gap-2">
                  <a
                    href="#"
                    className="flex-1 px-2 py-2 bg-green-900 text-retro-green-light text-xs border border-retro-green hover:bg-retro-green hover:text-retro-dark transition-all text-center"
                  >
                    TWITTER
                  </a>
                  <a
                    href="#"
                    className="flex-1 px-2 py-2 bg-green-900 text-retro-green-light text-xs border border-retro-green hover:bg-retro-green hover:text-retro-dark transition-all text-center"
                  >
                    COPY LINK
                  </a>
                </div>
              </div>
            </div>

            {/* Tags */}
            {article.tags.length > 0 && (
              <div className="card-retro border-t-2 border-green-900">
                <h3 className="text-retro-green mb-4 font-mono">TAGS:</h3>
                <div className="flex flex-wrap gap-3">
                  {article.tags.map((tag) => (
                    <a
                      key={tag}
                      href={`/tags?tag=${tag}`}
                      className="
                        inline-flex items-center gap-2 px-3 py-2
                        bg-green-900 text-retro-green-light text-sm
                        border border-retro-green
                        hover:bg-retro-green hover:text-retro-dark
                        transition-all
                      "
                    >
                      <Tag size={14} />
                      {tag}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation to Other Articles */}
      <div className="border-t-4 border-retro-green bg-retro-dark">
        <div className="container py-12" style={{paddingTop: '29px', paddingBottom: '25px'}}>
          <h3 className="text-retro-green text-2xl mb-8">CONTINUE READING</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Previous Article */}
            <a
              href={`/blog/${Math.max(1, parseInt(articleId) - 1)}`}
              className="card-retro group hover:border-retro-cyan transition-all"
            >
              <p className="text-retro-green-light text-xs mb-2 font-mono">&lt; PREVIOUS</p>
              <h4 className="text-retro-green group-hover:text-retro-cyan transition-colors">
                Earlier Article
              </h4>
            </a>

            {/* Next Article */}
            <a
              href={`/blog/${Math.min(6, parseInt(articleId) + 1)}`}
              className="card-retro group hover:border-retro-cyan transition-all text-right"
            >
              <p className="text-retro-green-light text-xs mb-2 font-mono">NEXT &gt;</p>
              <h4 className="text-retro-green group-hover:text-retro-cyan transition-colors">
                Later Article
              </h4>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
