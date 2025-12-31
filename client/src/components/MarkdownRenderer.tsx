import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

/**
 * MarkdownRenderer Component - Retro 8-Bit Blog
 * Design: Renders Markdown with syntax highlighting, math formulas, and copy buttons
 * Features:
 * - GitHub Flavored Markdown (GFM) support
 * - LaTeX math formula rendering
 * - Syntax highlighting with Highlight.js
 * - Copy-to-clipboard functionality for code blocks
 * - Retro 8-bit styling
 */

interface MarkdownRendererProps {
  content: string;
}

// Highlight.js styles are injected via CSS
const highlightStyles = `
  .hljs { background: #1a1a1a; color: #a1a1a1; }
  .hljs-attr { color: #a1a1a1; }
  .hljs-string { color: #87d96c; }
  .hljs-number { color: #d96c87; }
  .hljs-literal { color: #d96c87; }
  .hljs-attr { color: #87d96c; }
  .hljs-function { color: #87d96c; }
  .hljs-title { color: #87d96c; }
  .hljs-params { color: #a1a1a1; }
  .hljs-keyword { color: #d96c87; }
  .hljs-comment { color: #5a5a5a; }
  .hljs-meta { color: #5a5a5a; }
  .hljs-code { color: #87d96c; }
  .hljs-variable { color: #a1a1a1; }
  .hljs-built_in { color: #87d96c; }
`;

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <>
      <style>{highlightStyles}</style>
      <div className="markdown-content prose prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          // Custom heading styles
          h1: ({ node, ...props }) => (
            <h1 className="text-retro-green text-3xl font-bold mt-8 mb-4 border-b-2 border-retro-green pb-2" {...props} />
          ),
          h2: ({ node, ...props }) => (
            <h2 className="text-retro-cyan text-2xl font-bold mt-6 mb-3" {...props} />
          ),
          h3: ({ node, ...props }) => (
            <h3 className="text-retro-green-light text-xl font-bold mt-4 mb-2" {...props} />
          ),
          h4: ({ node, ...props }) => (
            <h4 className="text-retro-green-light text-lg font-bold mt-3 mb-2" {...props} />
          ),
          h5: ({ node, ...props }) => (
            <h5 className="text-retro-green-light font-bold mt-2 mb-1" {...props} />
          ),
          h6: ({ node, ...props }) => (
            <h6 className="text-retro-green-light font-bold text-sm mt-2 mb-1" {...props} />
          ),

          // Paragraph styles
          p: ({ node, ...props }) => (
            <p className="text-retro-green-light leading-relaxed mb-4" {...props} />
          ),

          // List styles
          ul: ({ node, ...props }) => (
            <ul className="list-disc list-inside text-retro-green-light mb-4 space-y-1" {...props} />
          ),
          ol: ({ node, ...props }) => (
            <ol className="list-decimal list-inside text-retro-green-light mb-4 space-y-1" {...props} />
          ),
          li: ({ node, ...props }) => (
            <li className="ml-4" {...props} />
          ),

          // Code block with copy button
          code: ({ node, inline, className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : 'text';
            const codeString = String(children).replace(/\n$/, '');

            if (!inline) {
              return (
                <div className="relative my-4 bg-retro-dark border-2 border-retro-green rounded overflow-hidden">
                  {/* Language label */}
                  <div className="flex items-center justify-between bg-green-900 px-4 py-2 border-b border-retro-green">
                    <span className="text-retro-green-light text-xs font-mono font-bold">
                      {language.toUpperCase()}
                    </span>
                    <button
                      onClick={() => handleCopyCode(codeString)}
                      className="flex items-center gap-1 px-2 py-1 bg-retro-green text-retro-dark hover:bg-retro-cyan transition-colors text-xs font-bold rounded"
                      title="Copy code"
                    >
                      {copiedCode === codeString ? (
                        <>
                          <Check size={14} />
                          COPIED
                        </>
                      ) : (
                        <>
                          <Copy size={14} />
                          COPY
                        </>
                      )}
                    </button>
                  </div>

                  {/* Code content */}
                  <pre className="p-4 overflow-x-auto">
                    <code className={className} {...props}>
                      {children}
                    </code>
                  </pre>
                </div>
              );
            }

            // Inline code
            return (
              <code
                className="bg-green-900 text-retro-cyan px-2 py-1 rounded font-mono text-sm border border-green-700"
                {...props}
              >
                {children}
              </code>
            );
          },

          // Blockquote styles
          blockquote: ({ node, ...props }) => (
            <blockquote
              className="border-l-4 border-retro-green bg-green-900 bg-opacity-20 pl-4 py-2 my-4 text-retro-green-light italic"
              {...props}
            />
          ),

          // Link styles
          a: ({ node, href, children, ...props }) => (
            <a
              href={href}
              className="text-retro-cyan hover:text-retro-green underline transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),

          // Table styles
          table: ({ node, ...props }) => (
            <div className="overflow-x-auto my-4">
              <table className="w-full border-collapse border-2 border-retro-green" {...props} />
            </div>
          ),
          thead: ({ node, ...props }) => (
            <thead className="bg-green-900 border-b-2 border-retro-green" {...props} />
          ),
          th: ({ node, ...props }) => (
            <th className="text-retro-green font-bold px-4 py-2 text-left border border-retro-green" {...props} />
          ),
          td: ({ node, ...props }) => (
            <td className="text-retro-green-light px-4 py-2 border border-green-900" {...props} />
          ),

          // Horizontal rule
          hr: ({ node, ...props }) => (
            <hr className="my-6 border-t-2 border-retro-green" {...props} />
          ),

          // Strong and emphasis
          strong: ({ node, ...props }) => (
            <strong className="text-retro-green font-bold" {...props} />
          ),
          em: ({ node, ...props }) => (
            <em className="text-retro-cyan italic" {...props} />
          ),

          // Task list items (GitHub Flavored Markdown)
          input: ({ node, type, checked, ...props }: any) => {
            if (type === 'checkbox') {
              return (
                <input
                  type="checkbox"
                  checked={checked}
                  disabled
                  className="mr-2 accent-retro-green"
                  {...props}
                />
              );
            }
            return <input type={type} {...props} />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
    </>
  );
}
