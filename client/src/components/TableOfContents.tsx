import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * TableOfContents Component - Retro 8-Bit Blog
 * Design: Auto-generates TOC from article headings with smooth scroll navigation
 * Features:
 * - Automatically extracts headings from article content
 * - Smooth scroll navigation
 * - Active heading highlight
 * - Retro 8-bit styling
 */

interface Heading {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  articleId: string;
}

export default function TableOfContents({ articleId }: TableOfContentsProps) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    // Extract headings from the article content
    const article = document.querySelector(`[data-article-id="${articleId}"]`);
    if (!article) return;

    const headingElements = article.querySelectorAll('h1, h2, h3, h4, h5, h6');
    const extractedHeadings: Heading[] = [];

    headingElements.forEach((element, index) => {
      const level = parseInt(element.tagName[1]);
      const text = element.textContent || '';
      const id = element.id || `heading-${index}`;

      // Set id if not present
      if (!element.id) {
        element.id = id;
      }

      extractedHeadings.push({ id, text, level });
    });

    setHeadings(extractedHeadings);

    // Setup intersection observer for active heading
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );

    headingElements.forEach((element) => {
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [articleId]);

  const handleScroll = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveId(id);
    }
  };

  if (headings.length === 0) {
    return null;
  }

  // Filter out h1 headings (usually the article title)
  const filteredHeadings = headings.filter((h) => h.level > 1);

  if (filteredHeadings.length === 0) {
    return null;
  }

  return (
    <div className="sticky top-20 bg-retro-dark border-2 border-retro-green rounded overflow-hidden max-h-[calc(100vh-120px)] flex flex-col">
      {/* TOC Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between px-4 py-3 bg-green-900 border-b-2 border-retro-green hover:bg-green-800 transition-colors"
      >
        <span className="text-retro-green font-bold text-sm font-mono">TABLE OF CONTENTS</span>
        <ChevronDown
          size={16}
          className={`text-retro-green transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* TOC Content */}
      {isOpen && (
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {filteredHeadings.map((heading) => {
            const paddingLeft = (heading.level - 2) * 12;
            const isActive = activeId === heading.id;

            return (
              <button
                key={heading.id}
                onClick={() => handleScroll(heading.id)}
                className={`
                  w-full text-left px-3 py-2 rounded text-xs font-mono transition-all
                  ${
                    isActive
                      ? 'bg-retro-green text-retro-dark font-bold'
                      : 'text-retro-green-light hover:text-retro-green hover:bg-green-900'
                  }
                `}
                style={{ paddingLeft: `${12 + paddingLeft}px` }}
              >
                <span className="line-clamp-2">{heading.text}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
