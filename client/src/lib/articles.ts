/**
 * Articles Data & Types
 * Complete article data with full content for detail pages
 */

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  tags: string[];
  image: string;
  author: string;
  readTime: number; // in minutes
}

// 静态文章已清空，所有文章现在从数据库读取
export const articles: Article[] = [];


/**
 * Get all unique tags from articles
 */
export function getAllTags(): string[] {
  const tagSet = new Set<string>();
  articles.forEach(article => {
    article.tags.forEach(tag => tagSet.add(tag));
  });
  return Array.from(tagSet).sort();
}

/**
 * Get articles by tag
 */
export function getArticlesByTag(tag: string): Article[] {
  return articles.filter(article => article.tags.includes(tag));
}


/**
 * Get article by ID
 */
export function getArticleById(id: string): Article | undefined {
  return articles.find(article => article.id === id);
}
