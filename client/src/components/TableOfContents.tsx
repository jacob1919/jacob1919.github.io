import { extractHeadings } from "@shared/headings";
import { ListTree } from "lucide-react";
import { useMemo } from "react";

export default function TableOfContents({ content }: { content: string }) {
  const headings = useMemo(() => extractHeadings(content), [content]);

  if (headings.length < 2) {
    return null;
  }

  return (
    <nav className="terminal-panel p-4 sticky top-24" aria-label="文章目录">
      <div className="flex items-center gap-2 text-xs font-semibold text-retro-green pb-3 mb-3 border-b border-retro-border">
        <ListTree size={14} />
        <span>目录</span>
      </div>
      <ul className="space-y-2 text-xs">
        {headings.map(item => (
          <li
            key={item.id}
            style={{ paddingLeft: `${(item.level - 1) * 0.75}rem` }}
          >
            <a
              href={`#${item.id}`}
              className="block text-retro-green-light hover:text-retro-green transition-colors truncate py-0.5"
            >
              <span className="text-retro-dim mr-1.5">
                {item.level === 1 ? "#" : item.level === 2 ? "##" : "·"}
              </span>
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
