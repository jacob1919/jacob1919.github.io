import React, { useState, useEffect, useCallback, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PanelResizeHandle, Panel, PanelGroup } from 'react-resizable-panels';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';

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

import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  FileText,
  Plus,
  Trash2,
  Save,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  FolderOpen,
  Link2,
  Code,
  Bold,
  Italic,
  List,
  Quote,
  Heading1,
  Heading2,
  Heading3,
  Edit3,
  ArrowUp,
  Download,
  ExternalLink,
  Type,
  Tag,
  Upload,
  XCircle,
  Image as ImageIcon,
} from 'lucide-react';

// 文档类型定义
type Document = {
  id: number;
  fileName: string;
  fileKey: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  description?: string;
  createdAt: Date;
  article?: {
    id: number;
    title: string;
    slug: string;
    published: string;
    excerpt: string | null;
    readTime: number;
    tags: string | null;
    content?: string;
  };
};

// 程序员常用字体
const FONTS = [
  { name: 'Maple Mono', value: "'Maple Mono', monospace" },
  { name: '默认', value: '' },
  { name: 'Fira Code', value: "'Fira Code', monospace" },
  { name: 'JetBrains Mono', value: "'JetBrains Mono', monospace" },
  { name: 'Source Code Pro', value: "'Source Code Pro', monospace" },
  { name: 'Monaco', value: "Monaco, 'Courier New', monospace" },
  { name: 'Consolas', value: "Consolas, 'Courier New', monospace" },
  { name: 'Ubuntu Mono', value: "'Ubuntu Mono', monospace" },
  { name: 'Roboto Mono', value: "'Roboto Mono', monospace" },
];

export default function Documents() {
  // 状态
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFont, setSelectedFont] = useState('');
  const [currentTags, setCurrentTags] = useState<string[]>([]);

  // 标签对话框状态
  const [tagsDialogOpen, setTagsDialogOpen] = useState(false);
  const [tagsValue, setTagsValue] = useState('');

  // 重命名对话框状态
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [docToRename, setDocToRename] = useState<Document | null>(null);

  // 图片上传状态
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // 座右铭编辑状态
  const [mottoDialogOpen, setMottoDialogOpen] = useState(false);
  const [mottoValue, setMottoValue] = useState('');

  // 图片上传 ref
  const imageInputRef = useRef<HTMLInputElement>(null);

  // 初始化座右铭
  useEffect(() => {
    const savedMotto = localStorage.getItem('blog-motto');
    if (savedMotto) {
      setMottoValue(savedMotto);
    } else {
      // 默认座右铭
      const defaultMotto = 'A personal blog dedicated to retro computing, 8-bit aesthetics, and modern technology. Exploring the intersection of classic systems, pixel art, and digital culture.';
      setMottoValue(defaultMotto);
    }
  }, []);

  // 保存座右铭
  const handleSaveMotto = () => {
    localStorage.setItem('blog-motto', mottoValue);
    // 触发自定义事件通知其他组件更新
    window.dispatchEvent(new CustomEvent('motto-updated'));
    setMottoDialogOpen(false);
    toast.success('座右铭已保存，页面标题将更新');
  };

  // 文件上传 ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 面板 ref
  const sidebarPanelRef = useRef<any>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // API 调用
  const { data: documentsData, isLoading: isLoadingDocs, refetch } = trpc.files.getDocuments.useQuery();
  const updateDocMutation = trpc.files.updateDocument.useMutation();
  const renameFileMutation = trpc.files.renameFile.useMutation();
  const createDocMutation = trpc.files.createDocument.useMutation();
  const uploadMutation = trpc.files.upload.useMutation();
  const uploadImageMutation = trpc.files.uploadImage.useMutation();
  const deleteMutation = trpc.files.delete.useMutation();
  const togglePublishMutation = trpc.files.togglePublish.useMutation();

  // 更新本地文档列表
  useEffect(() => {
    if (documentsData) {
      setDocuments(documentsData as Document[]);
    }
  }, [documentsData]);

  // 过滤文档
  const filteredDocs = documents.filter(doc => {
    const title = doc.article?.title || doc.fileName;
    return title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // 解析标签
  const parseTags = (tagsStr: string | null): string[] => {
    if (!tagsStr) return [];
    try {
      const tags = JSON.parse(tagsStr);
      return Array.isArray(tags) ? tags : [];
    } catch {
      return [];
    }
  };

  // 上传图片到服务器并返回 URL
  const uploadImageToServer = async (file: File): Promise<string> => {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      throw new Error('只支持图片文件');
    }

    // 验证文件大小 (限制 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error('图片大小不能超过 10MB');
    }

    // 转换为 base64
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1]; // 移除 data:image/xxx;base64, 前缀

        try {
          const result = await uploadImageMutation.mutateAsync({
            fileName: file.name,
            fileData: base64,
            mimeType: file.type,
          });
          resolve(result.url);
        } catch (error) {
          reject(new Error('图片上传失败'));
        }
      };
      reader.onerror = () => reject(new Error('文件读取失败'));
      reader.readAsDataURL(file);
    });
  };

  // 在光标位置插入图片 Markdown
  const insertImageMarkdown = (imageUrl: string, altText: string = '图片') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // 服务器端已经对URL进行了编码，直接使用
    const imageMarkdown = `![${altText}](${imageUrl})`;
    const start = textarea.selectionStart;
    const newText = content.substring(0, start) + imageMarkdown + content.substring(start);
    setContent(newText);

    setTimeout(() => {
      textarea.focus();
      const cursorPos = start + imageMarkdown.length;
      textarea.setSelectionRange(cursorPos, cursorPos);
    }, 0);
  };

  // 选择文档
  const selectDocument = useCallback(async (doc: Document) => {
    setSelectedDoc(doc);
    if (doc.article?.content !== undefined) {
      setContent(doc.article.content);
    } else {
      setContent('');
    }
    // 加载标签
    const tags = parseTags(doc.article?.tags || null);
    setCurrentTags(tags);
    setTagsValue(tags.join(', '));
  }, []);

  // 打开标签对话框
  const openTagsDialog = (e: React.MouseEvent) => {
    e?.stopPropagation();
    setTagsDialogOpen(true);
  };

  // 保存标签
  const saveTags = async () => {
    if (!selectedDoc?.article) return;

    try {
      const tagsArray = tagsValue
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      await updateDocMutation.mutateAsync({
        articleId: selectedDoc.article.id,
        tags: JSON.stringify(tagsArray),
      });
      toast.success('标签保存成功');
      setCurrentTags(tagsArray);
      setTagsDialogOpen(false);
      refetch();
    } catch (error) {
      toast.error('标签保存失败');
      console.error(error);
    }
  };

  // 打开重命名对话框
  const openRenameDialog = (doc: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    setDocToRename(doc);
    setRenameValue(doc.article?.title || doc.fileName.replace('.md', ''));
    setRenameDialogOpen(true);
  };

  // 执行重命名
  const executeRename = async () => {
    if (!docToRename || !renameValue.trim()) {
      console.error('[executeRename] docToRename or renameValue is missing');
      return;
    }

    try {
      await renameFileMutation.mutateAsync({
        fileId: docToRename.id,
        newTitle: renameValue.trim(),
      });
      toast.success('重命名成功');
      setRenameDialogOpen(false);
      setDocToRename(null);
      refetch();
    } catch (error) {
      toast.error('重命名失败');
      console.error('[executeRename] Error:', error);
    }
  };

  // 创建新文档
  const createNewDoc = async () => {
    const title = prompt('请输入文档标题：', '未命名文档');
    if (!title || !title.trim()) return;

    try {
      await createDocMutation.mutateAsync({
        title: title.trim(),
        content: '', // 空内容
      });
      toast.success('文档创建成功');
      refetch();
    } catch (error) {
      toast.error('创建失败');
      console.error(error);
    }
  };

  // 上传本地文档
  const uploadLocalDoc = () => {
    fileInputRef.current?.click();
  };

  // 处理文件上传
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.md') && file.type !== 'text/markdown') {
      toast.error('只支持上传 Markdown (.md) 文件');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      const title = file.name.replace('.md', '');

      try {
        await createDocMutation.mutateAsync({
          title,
          content,
        });
        toast.success('文档上传成功');
        refetch();
      } catch (error) {
        toast.error('上传失败');
        console.error(error);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // 保存文档
  const saveDocument = async () => {
    if (!selectedDoc?.article) return;

    setIsSaving(true);
    try {
      await updateDocMutation.mutateAsync({
        articleId: selectedDoc.article.id,
        content,
      });
      toast.success('保存成功');
      refetch();
    } catch (error) {
      toast.error('保存失败');
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  // 删除文档
  const deleteDocument = async (doc: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`确定要删除 "${doc.article?.title || doc.fileName}" 吗？`)) return;

    try {
      await deleteMutation.mutateAsync({ fileId: doc.id });
      toast.success('删除成功');
      if (selectedDoc?.id === doc.id) {
        setSelectedDoc(null);
        setContent('');
        setCurrentTags([]);
      }
      refetch();
    } catch (error) {
      toast.error('删除失败');
      console.error(error);
    }
  };

  // 从博客撤回（设为草稿）
  const unpublishFromBlog = async (doc: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!doc.article || doc.article.published !== 'published') return;

    try {
      await togglePublishMutation.mutateAsync({ articleId: doc.article.id });
      toast.success('已从博客撤回');
      refetch();
    } catch (error) {
      toast.error('操作失败');
      console.error(error);
    }
  };

  // 发布到博客
  const publishToBlog = async (doc: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!doc.article || doc.article.published === 'published') return;

    try {
      await togglePublishMutation.mutateAsync({ articleId: doc.article.id });
      toast.success('已发布到博客');
      refetch();
    } catch (error) {
      toast.error('操作失败');
      console.error(error);
    }
  };

  // 查看预览
  const viewPreview = (doc: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    if (doc.article?.slug) {
      window.open(`/article/${doc.article.slug}`, '_blank');
    } else {
      toast.error('该文档还没有发布，无法预览');
    }
  };

  // 下载文档
  const downloadDocument = async (doc: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const docContent = doc.article?.content || '# ' + (doc.article?.title || doc.fileName);
      const blob = new Blob([docContent], { type: 'text/markdown' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = (doc.article?.title || doc.fileName) + '.md';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('下载成功');
    } catch (error) {
      toast.error('下载失败');
      console.error(error);
    }
  };

  // 切换侧边栏
  const toggleSidebar = () => {
    if (sidebarPanelRef.current) {
      if (sidebarCollapsed) {
        sidebarPanelRef.current.expand();
      } else {
        sidebarPanelRef.current.collapse();
      }
      setSidebarCollapsed(!sidebarCollapsed);
    }
  };

  // Markdown 工具栏插入函数
  const insertMarkdown = (before: string, after: string = '', placeholder: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end) || placeholder;

    // 使用函数式更新确保基于最新状态
    setContent(prevContent => {
      const newText = prevContent.substring(0, start) + before + selectedText + after + prevContent.substring(end);

      // 在下一个事件循环中设置光标位置
      requestAnimationFrame(() => {
        textarea.focus();
        textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
        // 滚动到光标位置
        const cursorPosition = start + before.length + selectedText.length;
        const textBeforeCursor = newText.substring(0, cursorPosition);
        const lines = textBeforeCursor.split('\n');
        const lineHeight = parseInt(getComputedStyle(textarea).lineHeight);
        textarea.scrollTop = (lines.length - 1) * lineHeight - textarea.clientHeight / 2;
      });

      return newText;
    });
  };

  // 处理粘贴事件（支持粘贴图片）
  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.indexOf('image') !== -1) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          setIsUploadingImage(true);
          toast.loading('正在上传图片...', { id: 'image-upload' });

          try {
            const imageUrl = await uploadImageToServer(file);
            insertImageMarkdown(imageUrl, file.name || '图片');
            toast.success('图片已粘贴', { id: 'image-upload' });
          } catch (error) {
            toast.error(error instanceof Error ? error.message : '图片上传失败', { id: 'image-upload' });
          } finally {
            setIsUploadingImage(false);
          }
        }
        break;
      }
    }
  };

  // 处理图片上传
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    toast.loading('正在上传图片...', { id: 'image-upload' });

    try {
      const imageUrl = await uploadImageToServer(file);
      insertImageMarkdown(imageUrl, file.name || '图片');
      toast.success('图片已插入', { id: 'image-upload' });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '图片上传失败', { id: 'image-upload' });
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  };

  // 触发图片上传对话框
  const triggerImageUpload = () => {
    imageInputRef.current?.click();
  };

  // 快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveDocument();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        setShowPreview(!showPreview);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedDoc, content, sidebarCollapsed, showPreview]);

  // 自动保存 (10分钟)
  useEffect(() => {
    if (!content || !selectedDoc) return;

    const timer = setTimeout(() => {
      saveDocument();
    }, 600000);

    return () => clearTimeout(timer);
  }, [content, selectedDoc]);

  return (
    <div className="h-screen bg-retro-dark flex flex-col">
      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,text/markdown"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* 隐藏的图片上传 input */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between px-4 py-2 border-b-2 border-retro-green bg-retro-dark">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <button
            onClick={toggleSidebar}
            className="p-1 hover:bg-retro-green/10 text-retro-green transition flex-shrink-0"
            title="切换侧边栏 (Ctrl+B)"
          >
            {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
          <h1
            className="text-retro-green font-mono text-lg truncate"
            title={selectedDoc?.article?.title || '未选择文档'}
          >
            {selectedDoc?.article?.title || '未选择文档'}
          </h1>
          {selectedDoc?.article?.published === 'published' && (
            <span className="px-2 py-0.5 text-xs bg-retro-green text-retro-dark rounded font-mono flex-shrink-0">
              已发布
            </span>
          )}
          {selectedDoc?.article?.published === 'draft' && (
            <span className="px-2 py-0.5 text-xs border border-retro-green text-retro-green rounded font-mono flex-shrink-0">
              草稿
            </span>
          )}
          {currentTags.length > 0 && (
            <div className="flex items-center gap-1 px-2 py-1 border border-retro-green/30 rounded bg-retro-dark/50 flex-shrink-0">
              <Tag size={12} className="text-retro-green/50" />
              <span className="text-xs text-retro-green/70 font-mono whitespace-nowrap">
                {currentTags.map(tag => `#${tag}`).join(' ')}
              </span>
            </div>
          )}
          {selectedDoc && (
            <button
              onClick={openTagsDialog}
              className="px-2 py-1 text-xs border border-retro-green/50 text-retro-green/70 rounded font-mono hover:bg-retro-green/10 transition flex items-center gap-1 flex-shrink-0"
              title="管理标签"
            >
              <Tag size={12} />
              <span>标签</span>
            </button>
          )}
          <button
            onClick={() => setMottoDialogOpen(true)}
            className="px-2 py-1 text-xs border border-retro-green/50 text-retro-green/70 rounded font-mono hover:bg-retro-green/10 transition flex items-center gap-1 flex-shrink-0"
            title="Edit Motto"
          >
            <Quote size={12} />
            <span>Motto</span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowPreview(!showPreview)}
            className="border-retro-green text-retro-green hover:bg-retro-green/10"
            title="切换预览 (Ctrl+P)"
          >
            {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
          </Button>
          <Button
            size="sm"
            onClick={saveDocument}
            disabled={!selectedDoc || isSaving}
            className="bg-retro-green text-retro-dark hover:bg-retro-green-light disabled:opacity-50"
            title="保存 (Ctrl+S)"
          >
            <Save size={16} className={isSaving ? 'animate-spin' : ''} />
            <span className="ml-1">{isSaving ? '保存中...' : '保存'}</span>
          </Button>
          <Button
            size="sm"
            onClick={createNewDoc}
            className="bg-retro-green text-retro-dark hover:bg-retro-green-light"
            title="新建文档"
          >
            <Plus size={16} />
            <span className="ml-1 hidden sm:inline">新建</span>
          </Button>
          <button
            onClick={uploadLocalDoc}
            className="px-3 py-1.5 border-2 border-retro-green text-retro-green rounded hover:bg-retro-green/10 transition font-mono text-sm flex items-center gap-1"
            title="上传本地 Markdown 文件"
          >
            <Upload size={16} />
            <span className="hidden sm:inline">上传</span>
          </button>
        </div>
      </div>

      {/* 主内容区 */}
      <PanelGroup direction="horizontal" className="flex-1 min-h-0">
        {/* 左侧文档列表 */}
        <Panel
          ref={sidebarPanelRef}
          defaultSize={20}
          minSize={15}
          maxSize={40}
          collapsible
          collapsedSize={0}
          className={`transition-all duration-300 ${sidebarCollapsed ? '' : 'border-r-2 border-retro-green'}`}
        >
          <div className="flex flex-col h-full bg-retro-dark/50">
            {/* 搜索框 */}
            <div className="p-3 border-b border-retro-green/30">
              <div className="relative">
                <FolderOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-retro-green/50" />
                <Input
                  placeholder="搜索文档..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-retro-dark border-2 border-retro-green text-retro-green pl-9 placeholder-retro-green/50 font-mono text-sm"
                />
              </div>
            </div>

            {/* 文档列表 */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {isLoadingDocs ? (
                <p className="text-retro-green/50 text-center py-4 font-mono text-sm">加载中...</p>
              ) : filteredDocs.length === 0 ? (
                <p className="text-retro-green/50 text-center py-4 font-mono text-sm">
                  {searchQuery ? '没有找到匹配的文档' : '暂无文档'}
                </p>
              ) : (
                filteredDocs.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => selectDocument(doc)}
                    className={`group relative p-3 rounded cursor-pointer transition-all border-2 ${
                      selectedDoc?.id === doc.id
                        ? 'bg-retro-green/20 border-retro-green'
                        : 'bg-retro-dark/30 border-transparent hover:border-retro-green/50 hover:bg-retro-green/10'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <FileText className={`w-4 h-4 flex-shrink-0 ${
                        selectedDoc?.id === doc.id ? 'text-retro-green' : 'text-retro-green/70'
                      }`} />
                      <p className={`font-mono text-sm truncate flex-1 ${
                        selectedDoc?.id === doc.id ? 'text-retro-green' : 'text-retro-green/80'
                      }`}>
                        {doc.article?.title || doc.fileName}
                      </p>
                    </div>

                    {/* 按钮组 */}
                    <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                      {doc.article?.published === 'published' ? (
                        <button
                          onClick={(e) => unpublishFromBlog(doc, e)}
                          className="p-1 text-retro-green hover:text-red-400 transition"
                          title="从博客撤回"
                        >
                          <XCircle size={14} />
                        </button>
                      ) : (
                        <button
                          onClick={(e) => publishToBlog(doc, e)}
                          className="p-1 text-retro-green/50 hover:text-retro-green transition"
                          title="发布到博客"
                        >
                          <ArrowUp size={14} />
                        </button>
                      )}

                      <button
                        onClick={(e) => viewPreview(doc, e)}
                        className="p-1 text-retro-green/50 hover:text-retro-green transition"
                        title="查看预览"
                      >
                        <ExternalLink size={14} />
                      </button>

                      <button
                        onClick={(e) => downloadDocument(doc, e)}
                        className="p-1 text-retro-green/50 hover:text-retro-green transition"
                        title="下载文档"
                      >
                        <Download size={14} />
                      </button>

                      <button
                        onClick={(e) => openRenameDialog(doc, e)}
                        className="p-1 text-retro-green/50 hover:text-retro-green transition"
                        title="重命名"
                      >
                        <Edit3 size={14} />
                      </button>

                      <button
                        onClick={(e) => deleteDocument(doc, e)}
                        className="p-1 text-retro-green/50 hover:text-red-400 transition"
                        title="删除"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {doc.article?.published === 'published' && (
                      <div className="absolute bottom-2 right-2">
                        <span className="px-1.5 py-0.5 text-xs bg-retro-green/20 text-retro-green rounded font-mono">已发布</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="p-2 border-t border-retro-green/30 text-xs text-retro-green/50 font-mono text-center">
              {filteredDocs.length} 个文档
            </div>
          </div>
        </Panel>

        <PanelResizeHandle className={`w-1 bg-retro-green/30 hover:bg-retro-green transition-colors ${
          sidebarCollapsed ? 'hidden' : ''
        }`} />

        {/* 右侧编辑器/预览区 */}
        <Panel defaultSize={80} minSize={30}>
          {!selectedDoc ? (
            <div className="h-full flex items-center justify-center bg-retro-dark/30">
              <div className="text-center">
                <FileText className="w-16 h-16 mx-auto mb-4 text-retro-green/30" />
                <p className="text-retro-green/50 font-mono mb-2">未选择文档</p>
                <p className="text-retro-green/30 text-sm font-mono">
                  从左侧列表选择文档，或点击"新建"或"上传"创建
                </p>
              </div>
            </div>
          ) : (
            <PanelGroup direction="horizontal" className="h-full">
              {/* 编辑器 */}
              <Panel defaultSize={showPreview ? 50 : 100} minSize={20}>
                <div className="h-full flex flex-col">
                  <div className="px-2 py-1 border-b border-retro-green/30 bg-retro-dark/50">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-retro-green/70 text-sm font-mono px-2">编辑</span>

                      <div className="flex items-center gap-1 px-2 flex-wrap">
                        <button
                          onClick={() => insertMarkdown('# ', '')}
                          className="p-1 text-retro-green/50 hover:text-retro-green hover:bg-retro-green/10 transition"
                          title="一级标题"
                        >
                          <Heading1 size={14} />
                        </button>
                        <button
                          onClick={() => insertMarkdown('## ', '')}
                          className="p-1 text-retro-green/50 hover:text-retro-green hover:bg-retro-green/10 transition"
                          title="二级标题"
                        >
                          <Heading2 size={14} />
                        </button>
                        <button
                          onClick={() => insertMarkdown('### ', '')}
                          className="p-1 text-retro-green/50 hover:text-retro-green hover:bg-retro-green/10 transition"
                          title="三级标题"
                        >
                          <Heading3 size={14} />
                        </button>

                        <div className="w-px h-5 bg-retro-green/30 mx-1" />

                        <button
                          onClick={() => insertMarkdown('**', '**', '粗体文本')}
                          className="p-1 text-retro-green/50 hover:text-retro-green hover:bg-retro-green/10 transition"
                          title="粗体"
                        >
                          <Bold size={14} />
                        </button>
                        <button
                          onClick={() => insertMarkdown('*', '*', '斜体文本')}
                          className="p-1 text-retro-green/50 hover:text-retro-green hover:bg-retro-green/10 transition"
                          title="斜体"
                        >
                          <Italic size={14} />
                        </button>

                        <div className="w-px h-5 bg-retro-green/30 mx-1" />

                        <button
                          onClick={() => insertMarkdown('```\n', '\n```', '代码')}
                          className="p-1 text-retro-green/50 hover:text-retro-green hover:bg-retro-green/10 transition"
                          title="代码块"
                        >
                          <Code size={14} />
                        </button>
                        <button
                          onClick={() => insertMarkdown('> ', '')}
                          className="p-1 text-retro-green/50 hover:text-retro-green hover:bg-retro-green/10 transition"
                          title="引用"
                        >
                          <Quote size={14} />
                        </button>
                        <button
                          onClick={() => insertMarkdown('- ', '')}
                          className="p-1 text-retro-green/50 hover:text-retro-green hover:bg-retro-green/10 transition"
                          title="列表"
                        >
                          <List size={14} />
                        </button>

                        <div className="w-px h-5 bg-retro-green/30 mx-1" />

                        <button
                          onClick={() => insertMarkdown('[', '](url)', '链接文本')}
                          className="p-1 text-retro-green/50 hover:text-retro-green hover:bg-retro-green/10 transition"
                          title="链接"
                        >
                          <Link2 size={14} />
                        </button>
                        <button
                          onClick={triggerImageUpload}
                          className="p-1 text-retro-green/50 hover:text-retro-green hover:bg-retro-green/10 transition"
                          title="插入图片"
                        >
                          <ImageIcon size={14} />
                        </button>

                        <div className="w-px h-5 bg-retro-green/30 mx-1" />

                        <div className="relative">
                          <select
                            value={selectedFont}
                            onChange={(e) => setSelectedFont(e.target.value)}
                            className="bg-retro-dark border border-retro-green/30 text-retro-green/70 text-xs px-2 py-1 rounded hover:bg-retro-green/10 transition cursor-pointer appearance-none pr-6"
                            title="选择字体"
                          >
                            {FONTS.map(font => (
                              <option key={font.value} value={font.value}>
                                {font.name}
                              </option>
                            ))}
                          </select>
                          <Type size={12} className="absolute right-1 top-1/2 -translate-y-1/2 text-retro-green/50 pointer-events-none" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <textarea
                    ref={textareaRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onPaste={handlePaste}
                    className="flex-1 w-full bg-retro-dark text-retro-green p-4 font-mono text-sm resize-none focus:outline-none"
                    style={{ fontFamily: selectedFont || undefined }}
                    placeholder="开始写作... 支持 Ctrl+V 粘贴图片"
                    spellCheck={false}
                  />
                </div>
              </Panel>

              {/* 预览分隔符 */}
              {showPreview && (
                <>
                  <PanelResizeHandle className="w-1 bg-retro-green/30 hover:bg-retro-green transition-colors" />
                  <Panel defaultSize={50} minSize={20}>
                    <div className="h-full flex flex-col overflow-hidden">
                      <div className="px-4 py-2 border-b border-retro-green/30 bg-retro-dark/50">
                        <span className="text-retro-green/70 text-sm font-mono">预览</span>
                      </div>
                      <div
                        className="flex-1 overflow-y-auto p-6"
                        style={{ fontFamily: selectedFont || undefined }}
                      >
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
                            {content || '*暂无内容*'}
                          </ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  </Panel>
                </>
              )}
            </PanelGroup>
          )}
        </Panel>
      </PanelGroup>

      {/* 底部状态栏 */}
      <div className="flex items-center justify-between px-4 py-1 border-t border-retro-green bg-retro-dark text-xs text-retro-green/50 font-mono">
        <div className="flex items-center gap-4">
          <span>{selectedDoc?.article?.readTime || 0} 分钟阅读</span>
          <span>{content.length} 字</span>
        </div>
        <div className="flex items-center gap-2">
          {isSaving && <span>保存中...</span>}
          <span>Ctrl+S 保存 | Ctrl+B 侧边栏 | Ctrl+P 预览 | 工具栏图片按钮上传 | 支持 Ctrl+V 粘贴图片</span>
        </div>
      </div>

      {/* 座右铭编辑对话框 */}
      <Dialog open={mottoDialogOpen} onOpenChange={setMottoDialogOpen}>
        <DialogContent className="bg-retro-dark border-2 border-retro-green text-retro-green max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-retro-green font-mono flex items-center gap-2">
              <Quote size={18} />
              编辑座右铭
            </DialogTitle>
            <DialogDescription className="text-retro-green/70">
              自定义博客标题下方的座右铭文字，将显示在所有页面
            </DialogDescription>
          </DialogHeader>
          <textarea
            value={mottoValue}
            onChange={(e) => setMottoValue(e.target.value)}
            className="w-full h-32 px-3 py-2 bg-retro-dark border-2 border-retro-green text-retro-green font-mono text-sm resize-none focus:outline-none focus:border-retro-cyan"
            placeholder="输入你的座右铭..."
            autoFocus
          />
          <DialogFooter>
            <button
              onClick={() => setMottoDialogOpen(false)}
              className="px-4 py-2 border-2 border-retro-green text-retro-green rounded hover:bg-retro-green/10 transition font-mono text-sm"
            >
              取消
            </button>
            <button
              onClick={handleSaveMotto}
              disabled={!mottoValue.trim()}
              className="px-4 py-2 bg-retro-green text-retro-dark rounded hover:bg-retro-green/80 transition font-mono text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              保存
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 重命名对话框 */}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent className="bg-retro-dark border-2 border-retro-green text-retro-green">
          <DialogHeader>
            <DialogTitle className="text-retro-green font-mono">重命名文档</DialogTitle>
            <DialogDescription className="text-retro-green/70">
              为文档输入一个新的标题
            </DialogDescription>
          </DialogHeader>
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                executeRename();
              } else if (e.key === 'Escape') {
                setRenameDialogOpen(false);
              }
            }}
            className="bg-retro-dark border-2 border-retro-green text-retro-green font-mono"
            autoFocus
          />
          <DialogFooter>
            <button
              onClick={() => setRenameDialogOpen(false)}
              className="px-4 py-2 border-2 border-retro-green text-retro-green rounded hover:bg-retro-green/10 transition font-mono text-sm"
            >
              取消
            </button>
            <button
              onClick={executeRename}
              disabled={!renameValue.trim()}
              className="px-4 py-2 bg-retro-green text-retro-dark rounded hover:bg-retro-green/80 transition font-mono text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              确定
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 标签对话框 */}
      <Dialog open={tagsDialogOpen} onOpenChange={setTagsDialogOpen}>
        <DialogContent className="bg-retro-dark border-2 border-retro-green text-retro-green">
          <DialogHeader>
            <DialogTitle className="text-retro-green font-mono flex items-center gap-2">
              <Tag size={18} />
              管理标签
            </DialogTitle>
            <DialogDescription className="text-retro-green/70">
              为文档添加标签，用逗号分隔
            </DialogDescription>
          </DialogHeader>
          <Input
            value={tagsValue}
            onChange={(e) => setTagsValue(e.target.value)}
            placeholder="例如: 技术, 教程, React"
            className="bg-retro-dark border-2 border-retro-green text-retro-green font-mono"
            autoFocus
          />
          <DialogFooter>
            <button
              onClick={() => setTagsDialogOpen(false)}
              className="px-4 py-2 border-2 border-retro-green text-retro-green rounded hover:bg-retro-green/10 transition font-mono text-sm"
            >
              取消
            </button>
            <button
              onClick={saveTags}
              className="px-4 py-2 bg-retro-green text-retro-dark rounded hover:bg-retro-green/80 transition font-mono text-sm"
            >
              保存
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
