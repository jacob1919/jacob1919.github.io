import { Search } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";

interface SearchBoxProps {
  enableShortcut?: boolean;
  onSubmitComplete?: () => void;
  className?: string;
}

export default function SearchBox({
  enableShortcut = true,
  onSubmitComplete,
  className = "",
}: SearchBoxProps) {
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!enableShortcut) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enableShortcut]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      setLocation(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      setLocation("/search");
    }
    onSubmitComplete?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex items-center ${className}`}
    >
      <Search
        size={14}
        className="absolute left-3 text-retro-dim pointer-events-none"
      />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="搜索..."
        aria-label="搜索文章与测评"
        className="w-full md:w-40 lg:w-48 pl-8 pr-11 py-1.5 text-xs bg-retro-dark border border-retro-border text-retro-body placeholder:text-retro-dim md:focus:w-56 transition-all"
      />
      {enableShortcut && (
        <kbd className="hidden md:inline-block absolute right-2 px-1.5 py-0.5 text-[10px] text-retro-dim bg-retro-surface border border-retro-border pointer-events-none">
          ⌘K
        </kbd>
      )}
    </form>
  );
}
