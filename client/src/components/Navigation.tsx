import { getSiteConfig } from "@/lib/content";
import { Menu, Terminal, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import SearchBox from "./SearchBox";

const navItems = [
  { label: "首页", href: "/" },
  { label: "文章", href: "/blog" },
  { label: "标签", href: "/tags" },
  { label: "精神世界", href: "/about" },
  { label: "状态", href: "/status" },
];

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();
  const site = getSiteConfig();

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location === href || location.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 bg-retro-dark/95 backdrop-blur border-b border-retro-border">
      <div className="container h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 border border-retro-border bg-retro-surface flex items-center justify-center group-hover:border-retro-green transition-colors">
            <Terminal size={16} className="text-retro-green" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-sm md:text-base font-bold tracking-tight text-retro-body group-hover:text-retro-green transition-colors">
              {site.title}
            </span>
            <span className="inline-block w-1.5 h-3.5 bg-retro-green/80 animate-pulse" />
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="主导航">
          {navItems.map(item => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 text-xs transition-all border ${
                  active
                    ? "border-retro-green bg-retro-green/10 text-retro-green font-semibold"
                    : "border-transparent text-retro-green-light hover:text-retro-body hover:bg-retro-surface"
                }`}
              >
                <span className="text-retro-dim mr-1">&gt;</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center">
          <SearchBox enableShortcut />
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(prev => !prev)}
          className="md:hidden p-2 border border-retro-border text-retro-green-light hover:text-retro-green"
          aria-label="切换导航菜单"
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {isOpen && (
        <div className="md:hidden border-t border-retro-border bg-retro-surface px-4 py-4 space-y-3">
          <SearchBox
            enableShortcut={false}
            onSubmitComplete={() => setIsOpen(false)}
          />
          <div className="grid grid-cols-2 gap-2">
            {navItems.map(item => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`px-3 py-2 text-xs border ${
                  isActive(item.href)
                    ? "border-retro-green bg-retro-green/10 text-retro-green font-semibold"
                    : "border-retro-border text-retro-green-light"
                }`}
              >
                &gt; {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
