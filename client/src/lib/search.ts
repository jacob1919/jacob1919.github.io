import { articles, Article } from './articles';

/**
 * Search utilities for full-text search functionality
 */

export interface SearchResult {
  article: Article;
  matchType: 'title' | 'content' | 'tag' | 'author';
  relevance: number; // 0-100, higher is more relevant
}

/**
 * Normalize text for searching (lowercase, remove special chars)
 */
function normalizeText(text: string): string {
  return text.toLowerCase().trim();
}

/**
 * Calculate relevance score based on match position and type
 */
function calculateRelevance(
  text: string,
  query: string,
  matchType: 'title' | 'content' | 'tag' | 'author'
): number {
  const normalizedText = normalizeText(text);
  const normalizedQuery = normalizeText(query);

  if (!normalizedText.includes(normalizedQuery)) {
    return 0;
  }

  // Base relevance scores by match type
  const baseScores = {
    title: 100,
    tag: 90,
    author: 80,
    content: 50,
  };

  let score = baseScores[matchType];

  // Boost score if match is at the beginning
  if (normalizedText.startsWith(normalizedQuery)) {
    score += 20;
  }

  // Reduce score if match is far into the text
  const position = normalizedText.indexOf(normalizedQuery);
  if (position > 100) {
    score -= 10;
  }

  return Math.min(score, 100);
}

/**
 * Search articles by query string
 */
export function searchArticles(query: string): SearchResult[] {
  if (!query || query.trim().length === 0) {
    return [];
  }

  const results: Map<string, SearchResult> = new Map();

  articles.forEach((article) => {
    // Search in title
    const titleRelevance = calculateRelevance(article.title, query, 'title');
    if (titleRelevance > 0) {
      const key = `${article.id}-title`;
      if (!results.has(key) || results.get(key)!.relevance < titleRelevance) {
        results.set(key, {
          article,
          matchType: 'title',
          relevance: titleRelevance,
        });
      }
    }

    // Search in content
    const contentRelevance = calculateRelevance(article.content, query, 'content');
    if (contentRelevance > 0) {
      const key = `${article.id}-content`;
      if (!results.has(key) || results.get(key)!.relevance < contentRelevance) {
        results.set(key, {
          article,
          matchType: 'content',
          relevance: contentRelevance,
        });
      }
    }

    // Search in excerpt
    const excerptRelevance = calculateRelevance(article.excerpt, query, 'content');
    if (excerptRelevance > 0) {
      const key = `${article.id}-excerpt`;
      if (!results.has(key) || results.get(key)!.relevance < excerptRelevance) {
        results.set(key, {
          article,
          matchType: 'content',
          relevance: excerptRelevance,
        });
      }
    }

    // Search in tags
    article.tags.forEach((tag) => {
      const tagRelevance = calculateRelevance(tag, query, 'tag');
      if (tagRelevance > 0) {
        const key = `${article.id}-tag-${tag}`;
        if (!results.has(key) || results.get(key)!.relevance < tagRelevance) {
          results.set(key, {
            article,
            matchType: 'tag',
            relevance: tagRelevance,
          });
        }
      }
    });

    // Search in author
    const authorRelevance = calculateRelevance(article.author, query, 'author');
    if (authorRelevance > 0) {
      const key = `${article.id}-author`;
      if (!results.has(key) || results.get(key)!.relevance < authorRelevance) {
        results.set(key, {
          article,
          matchType: 'author',
          relevance: authorRelevance,
        });
      }
    }
  });

  // Convert to array and deduplicate by article ID, keeping highest relevance
  const uniqueResults: Map<string, SearchResult> = new Map();
  results.forEach((result) => {
    const existing = uniqueResults.get(result.article.id);
    if (!existing || existing.relevance < result.relevance) {
      uniqueResults.set(result.article.id, result);
    }
  });

  // Sort by relevance descending, then by date descending
  return Array.from(uniqueResults.values()).sort((a, b) => {
    if (b.relevance !== a.relevance) {
      return b.relevance - a.relevance;
    }
    return new Date(b.article.date).getTime() - new Date(a.article.date).getTime();
  });
}

/**
 * Get search suggestions based on partial query
 */
export function getSearchSuggestions(query: string, limit: number = 5): string[] {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const normalizedQuery = normalizeText(query);
  const suggestions = new Set<string>();

  // Collect suggestions from titles
  articles.forEach((article) => {
    const normalizedTitle = normalizeText(article.title);
    if (normalizedTitle.includes(normalizedQuery)) {
      suggestions.add(article.title);
    }

    // Collect suggestions from tags
    article.tags.forEach((tag) => {
      const normalizedTag = normalizeText(tag);
      if (normalizedTag.includes(normalizedQuery)) {
        suggestions.add(tag);
      }
    });
  });

  return Array.from(suggestions).slice(0, limit);
}

/**
 * Highlight search query in text
 */
export function highlightQuery(text: string, query: string): string {
  if (!query) return text;

  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}
