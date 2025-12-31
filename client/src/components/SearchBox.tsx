import { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { getSearchSuggestions } from '@/lib/search';

/**
 * SearchBox Component - Retro 8-Bit Style
 * Design: Pixel-perfect search input with suggestions dropdown
 */
export default function SearchBox() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Update suggestions as user types
  useEffect(() => {
    if (query.trim().length >= 2) {
      const newSuggestions = getSearchSuggestions(query, 5);
      setSuggestions(newSuggestions);
      setShowSuggestions(true);
      setSelectedIndex(-1);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || suggestions.length === 0) {
      if (e.key === 'Enter') {
        handleSearch();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          setQuery(suggestions[selectedIndex]);
          setShowSuggestions(false);
        } else {
          handleSearch();
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        break;
    }
  };

  const handleSearch = () => {
    if (query.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(query)}`;
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    window.location.href = `/search?q=${encodeURIComponent(suggestion)}`;
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  return (
    <div className="relative w-full max-w-md">
      {/* Search Input */}
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query.trim().length >= 2 && setShowSuggestions(true)}
          placeholder="Search articles..."
          className="
            w-full px-4 py-2 bg-green-900 text-retro-green border-2 border-retro-green
            placeholder-retro-green-light focus:outline-none focus:bg-green-800
            font-mono text-sm pr-12
          " style={{marginTop: '78px', width: '430px', height: '59px', marginLeft: '7px'}}
        />
        <div className="absolute right-3 flex items-center gap-1">
          {query && (
            <button
              onClick={handleClear}
              className="text-retro-green-light hover:text-retro-green transition-colors p-1"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
          <Search className="text-retro-green-light" size={16} style={{marginRight: '52px', width: '25px', height: '25px', marginTop: '65px'}} />
        </div>
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="
            absolute top-full left-0 right-0 mt-1 bg-retro-dark border-2 border-retro-green
            z-50 shadow-lg
          "
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={suggestion}
              onClick={() => handleSuggestionClick(suggestion)}
              className={`
                w-full text-left px-4 py-2 text-sm font-mono transition-colors
                ${index === selectedIndex
                  ? 'bg-retro-green text-retro-dark'
                  : 'bg-retro-dark text-retro-green-light hover:bg-green-900'
                }
                ${index !== suggestions.length - 1 ? 'border-b border-green-900' : ''}
              `}
            >
              <div className="flex items-center gap-2">
                <Search size={14} />
                <span>{suggestion}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Search Button */}
      <button
        onClick={handleSearch}
        className="
          absolute right-0 top-1/2 -translate-y-1/2 -mr-12 px-3 py-2
          bg-retro-green text-retro-dark border-2 border-retro-green
          hover:bg-retro-cyan hover:border-retro-cyan
          transition-all font-mono text-xs font-bold
          hidden sm:block
        " style={{marginTop: '37px', marginRight: '-37px'}}
      >
        GO
      </button>
    </div>
  );
}
