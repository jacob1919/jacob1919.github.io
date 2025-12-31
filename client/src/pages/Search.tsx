import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { searchArticles, SearchResult } from '@/lib/search';
import BlogCard from '@/components/BlogCard';
import { Search, AlertCircle } from 'lucide-react';

// Debug: Log search function
console.log('Search module imported, searchArticles function:', typeof searchArticles);

/**
 * Search Page - Retro 8-Bit Style
 * Design: Display search results with relevance ranking
 */
export default function SearchPage() {
  const [location] = useLocation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Get query from URL parameters
  useEffect(() => {
    // location from wouter is the full path like "/search?q=pixel"
    const url = new URL(window.location.href);
    const searchQuery = url.searchParams.get('q') || '';
    
    console.log('useEffect triggered, location:', location, 'searchQuery:', searchQuery);
    
    setQuery(searchQuery);

    if (searchQuery.trim()) {
      setIsSearching(true);
      // Simulate search delay for better UX
      const timer = setTimeout(() => {
        console.log('Executing search for:', searchQuery);
        const searchResults = searchArticles(searchQuery);
        console.log('Search results:', searchResults.length);
        setResults(searchResults);
        setIsSearching(false);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setResults([]);
      setIsSearching(false);
    }
  }, [location]);

  // Debug effect
  useEffect(() => {
    console.log('Search page state updated:', { query, results: results.length, isSearching });
  }, [query, results, isSearching]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchQuery = (formData.get('q') as string) || '';
    if (searchQuery.trim()) {
      // Use window.location.href to ensure URL change is detected
      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  const handleInputSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(value)}`;
    }
  };

  return (
    <main className="flex-1 bg-retro-dark">
      {/* Search Header */}
      <div className="bg-retro-dark border-b-4 border-retro-green">
        <div className="container py-12">
          <h1 className="text-retro-green text-4xl md:text-5xl mb-6 leading-tight">
            SEARCH ARTICLES
          </h1>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="Search by title, content, tags..."
                className="
                  w-full px-4 py-3 bg-green-900 text-retro-green border-2 border-retro-green
                  placeholder-retro-green-light focus:outline-none focus:bg-green-800
                  font-mono text-sm
                "
              />
              <Search className="absolute right-3 top-3 text-retro-green-light pointer-events-none" size={20} />
            </div>
            <button
              type="submit"
              className="btn-retro px-6 py-3 font-bold"
            >
              SEARCH
            </button>
          </form>

          {/* Search Info */}
          {query && (
            <p className="text-retro-green-light text-sm mt-4">
              {isSearching
                ? 'Searching...'
                : `Found ${results.length} result${results.length !== 1 ? 's' : ''} for "${query}"`}
            </p>
          )}
        </div>
      </div>

      {/* Search Results */}
      <div className="container py-12">
        {!query ? (
          // Empty state
          <div className="text-center py-12">
            <Search className="mx-auto mb-4 text-retro-green-light" size={48} />
            <h2 className="text-retro-green text-2xl mb-3">START SEARCHING</h2>
            <p className="text-retro-green-light mb-6">
              Enter a search query to find articles by title, content, tags, or author.
            </p>
            <div className="bg-green-900 border-2 border-retro-green p-4 text-left max-w-md mx-auto">
              <p className="text-retro-green font-mono text-sm mb-2">SEARCH TIPS:</p>
              <ul className="text-retro-green-light text-sm space-y-1">
                <li>• Search by article title</li>
                <li>• Search by tag (e.g., "retro", "pixel-art")</li>
                <li>• Search by author name</li>
                <li>• Search by content keywords</li>
              </ul>
            </div>
          </div>
        ) : isSearching ? (
          // Loading state
          <div className="text-center py-12">
            <div className="inline-block">
              <div className="animate-pulse">
                <div className="text-retro-green text-2xl mb-3">SEARCHING...</div>
                <div className="text-retro-green-light">Please wait</div>
              </div>
            </div>
          </div>
        ) : results.length > 0 ? (
          // Results found
          <div>
            {/* Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {results.map((result) => (
                <div key={result.article.id}>
                  <BlogCard
                    id={result.article.id}
                    title={result.article.title}
                    excerpt={result.article.excerpt}
                    date={result.article.date}
                    tags={result.article.tags}
                    image={result.article.image}
                  />
                  {/* Match Type Badge */}
                  <div className="mt-2 flex items-center gap-2">
                    <div className="bg-retro-green text-retro-dark px-2 py-1 text-xs font-bold">
                      {result.matchType.toUpperCase()}
                    </div>
                    <div className="text-retro-green-light text-xs">
                      Relevance: {result.relevance}%
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Results Summary */}
            <div className="border-t-2 border-green-900 pt-8">
              <p className="text-retro-green-light text-center">
                Showing {results.length} result{results.length !== 1 ? 's' : ''} for "{query}"
              </p>
            </div>
          </div>
        ) : (
          // No results found
          <div className="text-center py-12">
            <AlertCircle className="mx-auto mb-4 text-retro-green-light" size={48} />
            <h2 className="text-retro-green text-2xl mb-3">NO RESULTS FOUND</h2>
            <p className="text-retro-green-light mb-6">
              No articles match your search query "{query}".
            </p>
            <div className="space-y-3">
              <p className="text-retro-green-light text-sm">Try:</p>
              <ul className="text-retro-green-light text-sm space-y-1">
                <li>• Using different keywords</li>
                <li>• Checking for typos</li>
                <li>• Browsing by <a href="/tags" className="text-retro-cyan hover:text-retro-green">tags</a></li>
                <li>• Viewing <a href="/" className="text-retro-cyan hover:text-retro-green">all articles</a></li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      <div className="border-t-4 border-retro-green bg-retro-dark">
        <div className="container py-8">
          <div className="flex justify-between items-center">
            <a href="/" className="text-retro-cyan hover:text-retro-green transition-colors">
              &lt; BACK TO HOME
            </a>
            <p className="text-retro-green-light text-sm">
              <a href="/tags" className="text-retro-cyan hover:text-retro-green">
                BROWSE TAGS
              </a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
