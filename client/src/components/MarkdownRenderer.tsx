import { resolveAssetUrl } from "@/lib/content";
import { createHeadingSlugger } from "@shared/headings";
import { Check, Copy, Terminal } from "lucide-react";
import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import PrismLight from "react-syntax-highlighter/dist/esm/prism-light";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import c from "react-syntax-highlighter/dist/esm/languages/prism/c";
import cpp from "react-syntax-highlighter/dist/esm/languages/prism/cpp";
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import diff from "react-syntax-highlighter/dist/esm/languages/prism/diff";
import docker from "react-syntax-highlighter/dist/esm/languages/prism/docker";
import go from "react-syntax-highlighter/dist/esm/languages/prism/go";
import http from "react-syntax-highlighter/dist/esm/languages/prism/http";
import java from "react-syntax-highlighter/dist/esm/languages/prism/java";
import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import jsx from "react-syntax-highlighter/dist/esm/languages/prism/jsx";
import markdown from "react-syntax-highlighter/dist/esm/languages/prism/markdown";
import markup from "react-syntax-highlighter/dist/esm/languages/prism/markup";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import rust from "react-syntax-highlighter/dist/esm/languages/prism/rust";
import shellSession from "react-syntax-highlighter/dist/esm/languages/prism/shell-session";
import sql from "react-syntax-highlighter/dist/esm/languages/prism/sql";
import toml from "react-syntax-highlighter/dist/esm/languages/prism/toml";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import yaml from "react-syntax-highlighter/dist/esm/languages/prism/yaml";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import remarkGfm from "remark-gfm";

PrismLight.registerLanguage("typescript", typescript);
PrismLight.registerLanguage("ts", typescript);
PrismLight.registerLanguage("tsx", tsx);
PrismLight.registerLanguage("javascript", javascript);
PrismLight.registerLanguage("js", javascript);
PrismLight.registerLanguage("jsx", jsx);
PrismLight.registerLanguage("bash", bash);
PrismLight.registerLanguage("sh", bash);
PrismLight.registerLanguage("shell", bash);
PrismLight.registerLanguage("zsh", bash);
PrismLight.registerLanguage("shell-session", shellSession);
PrismLight.registerLanguage("json", json);
PrismLight.registerLanguage("markdown", markdown);
PrismLight.registerLanguage("md", markdown);
PrismLight.registerLanguage("css", css);
PrismLight.registerLanguage("markup", markup);
PrismLight.registerLanguage("html", markup);
PrismLight.registerLanguage("xml", markup);
PrismLight.registerLanguage("svg", markup);
PrismLight.registerLanguage("python", python);
PrismLight.registerLanguage("py", python);
PrismLight.registerLanguage("go", go);
PrismLight.registerLanguage("rust", rust);
PrismLight.registerLanguage("rs", rust);
PrismLight.registerLanguage("c", c);
PrismLight.registerLanguage("cpp", cpp);
PrismLight.registerLanguage("c++", cpp);
PrismLight.registerLanguage("java", java);
PrismLight.registerLanguage("sql", sql);
PrismLight.registerLanguage("yaml", yaml);
PrismLight.registerLanguage("yml", yaml);
PrismLight.registerLanguage("toml", toml);
PrismLight.registerLanguage("diff", diff);
PrismLight.registerLanguage("docker", docker);
PrismLight.registerLanguage("dockerfile", docker);
PrismLight.registerLanguage("http", http);

const terminalCodeTheme = {
  ...oneDark,
  'pre[class*="language-"]': {
    ...oneDark['pre[class*="language-"]'],
    background: "#0d1310",
    margin: 0,
  },
  'code[class*="language-"]': {
    ...oneDark['code[class*="language-"]'],
    background: "transparent",
  },
};

function extractText(children: React.ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(extractText).join("");
  }
  if (React.isValidElement(children)) {
    return extractText((children.props as { children?: React.ReactNode }).children);
  }
  return "";
}

function CodeBlock({
  code,
  language,
}: {
  code: string;
  language: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const normalizedLang = language.toLowerCase();

  return (
    <div className="my-5 border border-retro-border bg-[#0d1310] overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#121a16] border-b border-retro-border text-xs">
        <div className="flex items-center gap-2 text-retro-green-light">
          <Terminal size={13} className="text-retro-green" />
          <span className="uppercase tracking-wider font-medium">
            {language || "text"}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs text-retro-green-light hover:text-retro-green border border-transparent hover:border-retro-border transition-colors"
        >
          {copied ? (
            <>
              <Check size={12} className="text-retro-green" />
              <span className="text-retro-green">COPIED</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>COPY</span>
            </>
          )}
        </button>
      </div>
      <PrismLight
        language={normalizedLang || "text"}
        style={terminalCodeTheme}
        showLineNumbers={code.split("\n").length > 2}
        customStyle={{
          background: "#0d1310",
          padding: "1rem",
          margin: 0,
          fontSize: "0.875rem",
          lineHeight: "1.65",
        }}
        lineNumberStyle={{
          color: "#43594d",
          fontFamily: "'Maple Mono', monospace",
          fontSize: "0.75rem",
          paddingRight: "1rem",
          minWidth: "2.25rem",
          userSelect: "none",
        }}
        codeTagProps={{
          style: {
            fontFamily: "'Maple Mono', 'Fira Code', 'Consolas', monospace",
          },
        }}
      >
        {code}
      </PrismLight>
    </div>
  );
}

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export default function MarkdownRenderer({
  content,
  className = "",
}: MarkdownRendererProps) {
  const nextSlug = createHeadingSlugger();

  return (
    <div className={`retro-markdown ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => {
            const id = nextSlug(extractText(children));
            return <h1 id={id}>{children}</h1>;
          },
          h2: ({ children }) => {
            const id = nextSlug(extractText(children));
            return <h2 id={id}>{children}</h2>;
          },
          h3: ({ children }) => {
            const id = nextSlug(extractText(children));
            return <h3 id={id}>{children}</h3>;
          },
          a: ({ href, children, ...props }) => {
            const isExternal = href?.startsWith("http");
            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                {...props}
              >
                {children}
              </a>
            );
          },
          img: ({ src, alt, ...props }) => (
            <span className="block my-6">
              <img
                src={resolveAssetUrl(src)}
                alt={alt || ""}
                loading="lazy"
                className="max-w-full h-auto border border-retro-border"
                {...props}
              />
              {alt && (
                <span className="block mt-2 text-center text-xs text-retro-dim">
                  {alt}
                </span>
              )}
            </span>
          ),
          table: ({ children, ...props }) => (
            <div className="my-6 overflow-x-auto">
              <table {...props}>{children}</table>
            </div>
          ),
          pre: ({ children }) => {
            if (React.isValidElement(children)) {
              const childProps = children.props as {
                className?: string;
                children?: React.ReactNode;
              };
              const match = /language-([^\s]+)/.exec(
                childProps.className || ""
              );
              const rawCode = String(childProps.children ?? "").replace(
                /\n$/,
                ""
              );
              return (
                <CodeBlock
                  language={match ? match[1] : "text"}
                  code={rawCode}
                />
              );
            }
            return <pre>{children}</pre>;
          },
          code: ({ className: codeClass, children, ...props }) => (
            <code
              className={codeClass ? `inline-code ${codeClass}` : "inline-code"}
              {...props}
            >
              {children}
            </code>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
