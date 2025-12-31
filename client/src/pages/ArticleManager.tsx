import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';
import { trpc } from '@/lib/trpc';
import { Edit, Trash2, Eye, EyeOff, Plus, Calendar, Clock, User } from 'lucide-react';
import { Link } from 'wouter';

/**
 * Article Manager Page - Retro 8-Bit Style
 * Design: Admin interface for managing blog articles
 */
export default function ArticleManager() {
  const { language } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  
  // Fetch articles from database
  const { data: articles, isLoading, refetch } = trpc.articles.list.useQuery();
  
  // Mutations
  const updateMutation = trpc.articles.update.useMutation({
    onSuccess: () => refetch(),
  });
  const deleteMutation = trpc.articles.delete.useMutation({
    onSuccess: () => {
      refetch();
      setDeleteConfirm(null);
    },
  });

  // Toggle publish status
  const togglePublish = (id: number, currentStatus: string | null) => {
    const newStatus = currentStatus === 'published' ? 'draft' : 'published';
    updateMutation.mutate({ id, published: newStatus });
  };

  // Delete article
  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id });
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
            {language === 'zh' ? '请登录以管理文章' : 'Please login to manage articles'}
          </p>
          <a href={getLoginUrl()} className="btn-retro">
            {language === 'zh' ? '登录' : 'Login'}
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-retro-dark">
      {/* Page Header */}
      <div className="bg-retro-dark border-b-4 border-retro-green">
        <div className="container py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-retro-green text-3xl md:text-4xl mb-2 font-mono">
                {language === 'zh' ? '文章管理' : 'Article Manager'}
              </h1>
              <p className="text-retro-green-light text-sm">
                {language === 'zh' 
                  ? `共 ${articles?.length || 0} 篇文章`
                  : `${articles?.length || 0} articles total`
                }
              </p>
            </div>
            <Link href="/editor" className="btn-retro flex items-center gap-2">
              <Plus size={18} />
              {language === 'zh' ? '新建文章' : 'New Article'}
            </Link>
          </div>
        </div>
      </div>

      {/* Articles List */}
      <div className="container py-8">
        {isLoading ? (
          <div className="text-center text-retro-green-light py-12">
            {language === 'zh' ? '加载中...' : 'Loading...'}
          </div>
        ) : articles?.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-retro-green-light mb-4">
              {language === 'zh' ? '暂无文章' : 'No articles yet'}
            </p>
            <Link href="/editor" className="btn-retro">
              {language === 'zh' ? '创建第一篇文章' : 'Create your first article'}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {articles?.map((article) => {
              const tags = typeof article.tags === 'string' ? JSON.parse(article.tags) : article.tags || [];
              
              return (
                <div
                  key={article.id}
                  className="
                    border-2 border-retro-green p-4
                    hover:bg-green-900/20 transition-colors
                  "
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* Article Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        {/* Status Badge */}
                        <span className={`
                          px-2 py-1 text-xs font-mono
                          ${article.published === 'published' 
                            ? 'bg-retro-green text-retro-dark' 
                            : 'bg-yellow-600 text-retro-dark'
                          }
                        `}>
                          {article.published === 'published' 
                            ? (language === 'zh' ? '已发布' : 'Published')
                            : (language === 'zh' ? '草稿' : 'Draft')
                          }
                        </span>
                        
                        {/* Title */}
                        <h2 className="text-retro-green text-lg font-mono truncate">
                          {article.title}
                        </h2>
                      </div>
                      
                      {/* Metadata */}
                      <div className="flex flex-wrap gap-4 text-sm text-retro-green-light">
                        <div className="flex items-center gap-1">
                          <User size={14} />
                          <span>{article.author}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          <span>{article.date ? new Date(article.date).toLocaleDateString() : ''}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={14} />
                          <span>{article.readTime} min</span>
                        </div>
                      </div>
                      
                      {/* Tags */}
                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {tags.slice(0, 5).map((tag: string) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 bg-green-900 text-retro-green-light text-xs"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {/* View */}
                      <Link
                        href={`/article/${article.slug}`}
                        className="p-2 border border-retro-green text-retro-green hover:bg-retro-green hover:text-retro-dark transition-colors"
                        title={language === 'zh' ? '查看' : 'View'}
                      >
                        <Eye size={18} />
                      </Link>
                      
                      {/* Toggle Publish */}
                      <button
                        onClick={() => togglePublish(article.id, article.published)}
                        className={`
                          p-2 border transition-colors
                          ${article.published === 'published'
                            ? 'border-yellow-600 text-yellow-600 hover:bg-yellow-600 hover:text-retro-dark'
                            : 'border-retro-cyan text-retro-cyan hover:bg-retro-cyan hover:text-retro-dark'
                          }
                        `}
                        title={article.published === 'published' 
                          ? (language === 'zh' ? '取消发布' : 'Unpublish')
                          : (language === 'zh' ? '发布' : 'Publish')
                        }
                        disabled={updateMutation.isPending}
                      >
                        {article.published === 'published' ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                      
                      {/* Edit */}
                      <Link
                        href={`/editor/${article.id}`}
                        className="p-2 border border-retro-cyan text-retro-cyan hover:bg-retro-cyan hover:text-retro-dark transition-colors"
                        title={language === 'zh' ? '编辑' : 'Edit'}
                      >
                        <Edit size={18} />
                      </Link>
                      
                      {/* Delete */}
                      {deleteConfirm === article.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(article.id)}
                            className="px-2 py-1 bg-red-600 text-white text-xs hover:bg-red-700 transition-colors"
                            disabled={deleteMutation.isPending}
                          >
                            {language === 'zh' ? '确认' : 'Confirm'}
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="px-2 py-1 border border-retro-green text-retro-green text-xs hover:bg-retro-green hover:text-retro-dark transition-colors"
                          >
                            {language === 'zh' ? '取消' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(article.id)}
                          className="p-2 border border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                          title={language === 'zh' ? '删除' : 'Delete'}
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
