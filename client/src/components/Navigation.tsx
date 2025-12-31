import { Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import SearchBox from './SearchBox';

/**
 * Navigation Component - Retro 8-Bit Style
 * Design: Pixel-perfect borders, green screen aesthetic, responsive sidebar
 */
export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [customMotto, setCustomMotto] = useState<string | null>(null);

  // 从 localStorage 读取自定义座右铭
  useEffect(() => {
    const loadMotto = () => {
      const savedMotto = localStorage.getItem('blog-motto');
      setCustomMotto(savedMotto);
    };

    loadMotto();

    // 监听 storage 事件（跨标签页同步）
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'blog-motto') {
        loadMotto();
      }
    };

    // 监听自定义事件（同页面更新）
    const handleMottoUpdated = () => {
      loadMotto();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('motto-updated', handleMottoUpdated);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('motto-updated', handleMottoUpdated);
    };
  }, []);

  const navItems = [
    { label: '> Home', href: '/' },
    { label: '> Blog', href: '/blog' },
    { label: '> About', href: '/about' },
    { label: '> Contact', href: '/contact' },
    { label: '> Documents', href: '/documents' },
  ];

  return (
    <>


      {/* Mobile Menu Button */}
      <div className="fixed top-4 right-4 z-50 md:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="btn-retro-outline p-2"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Navigation Sidebar */}
      <nav
        className={`
          fixed left-0 top-0 h-screen w-64 bg-retro-dark border-r-4 border-retro-green
          transform transition-transform duration-300 z-40
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          md:relative md:w-auto md:h-auto md:border-r-0 md:border-b-4 md:flex md:flex-col md:mt-0
        `}
      >
        {/* Logo/Header with Description */}
        <Link href="/" className="block p-6 border-b-4 border-retro-green hover:bg-green-900/20 transition-colors" style={{height: '80px'}}>
          <div className="flex items-start gap-4" style={{marginTop: '-19px'}}>
            {/* Logo and Title - Vertical Stack */}
            <div className="flex flex-col items-center gap-2 flex-shrink-0">
              <img
                src="/images/pixel-logo.png"
                alt="Logo"
                className="w-8 h-8" style={{width: '60px', height: '60px', marginTop: '-11px', marginRight: '15px'}}
              />
              <h1 className="text-lg text-retro-green" style={{marginTop: '-12px'}}>8-BIT</h1>
            </div>
            {/* Description Text */}
            <p className="text-retro-green-light text-xs font-mono leading-tight flex-1 hidden md:block" style={{fontSize: '16px', paddingTop: '7px', marginTop: '11px'}}>
              {customMotto || 'A personal blog dedicated to retro computing, 8-bit aesthetics, and modern technology. Exploring the intersection of classic systems, pixel art, and digital culture.'}
            </p>
          </div>
        </Link>

        {/* Navigation Links */}
        <div className="relative flex-1 flex flex-col p-4 gap-2 md:flex-row md:p-0 md:gap-0 md:items-center md:border-b-4 md:border-retro-green">
          {/* All Nav Items */}
          <div className="flex flex-col gap-2 md:flex-row md:gap-0">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="
                  px-4 py-3 text-retro-green border-2 border-green-900
                  hover:bg-retro-green hover:text-retro-dark hover:border-retro-green
                  transition-all duration-150 block
                  md:border-0 md:border-b-2 md:py-2 md:px-6 md:text-sm
                  font-mono
                "
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Search Box - Desktop only, absolute centered */}
          <div className="hidden md:block absolute left-1/2 -translate-x-1/2">
            <SearchBox />
          </div>
        </div>

        {/* Footer Info */}
        <div className="p-4 border-t-4 border-retro-green text-xs text-retro-green-light md:hidden">
          <p>© 2024 8-BIT Blog. All rights reserved.</p>
          <p>Pixel perfect, retro styled.</p>
        </div>
      </nav>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
