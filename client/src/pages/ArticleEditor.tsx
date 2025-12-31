import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';
import { trpc } from '@/lib/trpc';
import { Save, Eye, EyeOff, ArrowLeft, Bold, Italic, Code, List, Link as LinkIcon, Image, Heading1, Heading2, Quote } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * Article Editor Page - Retro 8-Bit Style
 * Design: Split-pane Markdown editor with live preview
 */
export default function ArticleEditor() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const { language } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  
  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [tags, setTags] = useState('');
  const [image, setImage] = useState('');
  const [published, setPublished] = useState<'draft' | 'published'>('draft');
  const [showPreview, setShowPreview] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Fetch existing article if editing
  const { data: existingArticle, isLoading } = trpc.articles.getBySlug.useQuery(
    { slug: id || '' },
    { enabled: false } // We'll use a different approach
  );
  
  // Get article by ID for editing
  const { data: articles } = trpc.articles.list.useQuery();
  
  useEffect(() => {
    if (id && articles) {
      const article = articles.find(a => a.id === parseInt(id));
      if (article) {
        setTitle(article.title);
        setContent(article.content || '');
        setExcerpt(article.excerpt || '');
        setTags(typeof article.tags === 'string' ? JSON.parse(article.tags).join(', ') : '');
        setImage(article.image || '');
        setPublished(article.published as 'draft' | 'published' || 'draft');
      }
    }
  }, [id, articles]);
  
  // Mutations
  const createMutation = trpc.articles.create.useMutation({
    onSuccess: () => {
      setLocation('/manage');
    },
  });
  
  const updateMutation = trpc.articles.update.useMutation({
    onSuccess: () => {
      setLocation('/manage');
    },
  });
  
  // Insert markdown syntax at cursor
  const insertMarkdown = (syntax: string, wrap = false) => {
    const textarea = document.getElementById('content-editor') as HTMLTextAreaElement;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    
    let newText: string;
    if (wrap && selectedText) {
      newText = content.substring(0, start) + syntax + selectedText + syntax + content.substring(end);
    } else {
      newText = content.substring(0, start) + syntax + content.substring(end);
    }
    
    setContent(newText);
    
    // Restore focus and cursor position
    setTimeout(() => {
      textarea.focus();
      const newPosition = wrap ? start + syntax.length + selectedText.length + syntax.length : start + syntax.length;
      textarea.setSelectionRange(newPosition, newPosition);
    }, 0);
  };
  
  // Handle save
  const handleSave = async () => {
    if (!title.trim()) {
      alert(language === 'zh' ? '请输入标题' : 'Please enter a title');
      return;
    }
    
    setIsSaving(true);
    
    try {
      const tagsArray = tags.split(',').map(t => t.trim()).filter(t => t);
      
      if (id) {
        // Update existing article
        await updateMutation.mutateAsync({
          id: parseInt(id),
          title,
          content,
          excerpt: excerpt || content.substring(0, 200) + '...',
          tags: JSON.stringify(tagsArray),
          image: image || '/images/article-placeholder.png',
          published,
        });
      } else {
        // Create new article
        await createMutation.mutateAsync({
          title,
          content,
          excerpt: excerpt || content.substring(0, 200) + '...',
          author: user?.name || 'Anonymous',
          tags: JSON.stringify(tagsArray),
          image: image || '/images/article-placeholder.png',
          published,
        });
      }
    } catch (error) {
      console.error('Failed to save article:', error);
      alert(language === 'zh' ? '保存失败' : 'Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  // If not authenticated, show login prompt
  if (!isAuthenticated) {
    return (
      <main className="flex-1 bg-retro-dark flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-retro-green text-4xl mb-4 font-mono">
            {language === 'zh' ? '需要登录' : 'Login Required'}
          </h1>
          <p className="text-retro-green-light mb-8">
            {language === 'zh' ? '请登录以创建或编辑文章' : 'Please login to create or edit articles'}
          </p>
          <a href={getLoginUrl()} className="btn-retro">
            {language === 'zh' ? '登录' : 'Login'}
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-retro-dark flex flex-col h-screen">
      {/* Editor Header */}
      <div className="bg-retro-dark border-b-4 border-retro-green p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="/manage" className="text-retro-cyan hover:text-retro-green transition-colors">
              <ArrowLeft size={24} />
            </a>
            <h1 className="text-retro-green text-xl font-mono">
              {id 
                ? (language === 'zh' ? '编辑文章' : 'Edit Article')
                : (language === 'zh' ? '新建文章' : 'New Article')
              }
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Preview Toggle */}
            <button
              onClick={() => setShowPreview(!showPreview)}
              className={`
                p-2 border transition-colors
                ${showPreview 
                  ? 'border-retro-cyan text-retro-cyan' 
                  : 'border-retro-green text-retro-green'
                }
                hover:bg-green-900/50
              `}
              title={showPreview ? 'Hide Preview' : 'Show Preview'}
            >
              {showPreview ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            
            {/* Publish Status Toggle */}
            <button
              onClick={() => setPublished(published === 'published' ? 'draft' : 'published')}
              className={`
                px-3 py-2 border text-sm font-mono transition-colors
                ${published === 'published'
                  ? 'border-retro-green bg-retro-green text-retro-dark'
                  : 'border-yellow-600 text-yellow-600'
                }
              `}
            >
              {published === 'published' 
                ? (language === 'zh' ? '已发布' : 'Published')
                : (language === 'zh' ? '草稿' : 'Draft')
              }
            </button>
            
            {/* Save Button */}
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="btn-retro flex items-center gap-2"
            >
              <Save size={18} />
              {isSaving 
                ? (language === 'zh' ? '保存中...' : 'Saving...')
                : (language === 'zh' ? '保存' : 'Save')
              }
            </button>
          </div>
        </div>
      </div>
      
      {/* Editor Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Editor */}
        <div className={`flex flex-col ${showPreview ? 'w-1/2' : 'w-full'} border-r-2 border-retro-green`}>
          {/* Title Input */}
          <div className="p-4 border-b-2 border-green-900">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={language === 'zh' ? '文章标题...' : 'Article title...'}
              className="
                w-full bg-transparent text-retro-green text-2xl font-mono
                placeholder-retro-green-light focus:outline-none
              "
            />
          </div>
          
          {/* Metadata Inputs */}
          <div className="p-4 border-b-2 border-green-900 space-y-3">
            <div className="flex gap-4">
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder={language === 'zh' ? '标签 (逗号分隔)...' : 'Tags (comma separated)...'}
                className="
                  flex-1 bg-green-900/30 text-retro-green text-sm font-mono px-3 py-2
                  border border-green-900 placeholder-retro-green-light focus:outline-none focus:border-retro-green
                "
              />
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder={language === 'zh' ? '封面图片 URL...' : 'Cover image URL...'}
                className="
                  flex-1 bg-green-900/30 text-retro-green text-sm font-mono px-3 py-2
                  border border-green-900 placeholder-retro-green-light focus:outline-none focus:border-retro-green
                "
              />
            </div>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder={language === 'zh' ? '文章摘要 (可选)...' : 'Article excerpt (optional)...'}
              rows={2}
              className="
                w-full bg-green-900/30 text-retro-green text-sm font-mono px-3 py-2
                border border-green-900 placeholder-retro-green-light focus:outline-none focus:border-retro-green
                resize-none
              "
            />
          </div>
          
          {/* Toolbar */}
          <div className="p-2 border-b-2 border-green-900 flex flex-wrap gap-1">
            <button
              onClick={() => insertMarkdown('**', true)}
              className="p-2 text-retro-green hover:bg-green-900/50 transition-colors"
              title="Bold"
            >
              <Bold size={16} />
            </button>
            <button
              onClick={() => insertMarkdown('*', true)}
              className="p-2 text-retro-green hover:bg-green-900/50 transition-colors"
              title="Italic"
            >
              <Italic size={16} />
            </button>
            <button
              onClick={() => insertMarkdown('`', true)}
              className="p-2 text-retro-green hover:bg-green-900/50 transition-colors"
              title="Code"
            >
              <Code size={16} />
            </button>
            <div className="w-px h-6 bg-green-900 mx-1" />
            <button
              onClick={() => insertMarkdown('# ')}
              className="p-2 text-retro-green hover:bg-green-900/50 transition-colors"
              title="Heading 1"
            >
              <Heading1 size={16} />
            </button>
            <button
              onClick={() => insertMarkdown('## ')}
              className="p-2 text-retro-green hover:bg-green-900/50 transition-colors"
              title="Heading 2"
            >
              <Heading2 size={16} />
            </button>
            <div className="w-px h-6 bg-green-900 mx-1" />
            <button
              onClick={() => insertMarkdown('- ')}
              className="p-2 text-retro-green hover:bg-green-900/50 transition-colors"
              title="List"
            >
              <List size={16} />
            </button>
            <button
              onClick={() => insertMarkdown('> ')}
              className="p-2 text-retro-green hover:bg-green-900/50 transition-colors"
              title="Quote"
            >
              <Quote size={16} />
            </button>
            <button
              onClick={() => insertMarkdown('[链接文本](url)')}
              className="p-2 text-retro-green hover:bg-green-900/50 transition-colors"
              title="Link"
            >
              <LinkIcon size={16} />
            </button>
            <button
              onClick={() => insertMarkdown('![图片描述](url)')}
              className="p-2 text-retro-green hover:bg-green-900/50 transition-colors"
              title="Image"
            >
              <Image size={16} />
            </button>
          </div>
          
          {/* Content Editor */}
          <div className="flex-1 p-4 overflow-auto">
            <textarea
              id="content-editor"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={language === 'zh' ? '在这里输入 Markdown 内容...' : 'Write your Markdown content here...'}
              className="
                w-full h-full bg-transparent text-retro-green font-mono text-sm
                placeholder-retro-green-light focus:outline-none resize-none
                leading-relaxed
              "
            />
          </div>
        </div>
        
        {/* Right Panel - Preview */}
        {showPreview && (
          <div className="w-1/2 overflow-auto p-6 bg-retro-dark/50">
            <div className="prose prose-invert prose-green max-w-none">
              {title && (
                <h1 className="text-retro-green text-3xl mb-6 font-mono">{title}</h1>
              )}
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
                {content || (language === 'zh' ? '*预览将在这里显示...*' : '*Preview will appear here...*')}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
