/**
 * Multi-language Translations
 * Supports: Chinese (zh) and English (en)
 */

export type Language = 'zh' | 'en';

export interface Translations {
  // Navigation
  nav: {
    home: string;
    blog: string;
    about: string;
    contact: string;
    tags: string;
  };
  
  // Hero Section
  hero: {
    title: string;
    subtitle: string;
    description: string;
    cta_read: string;
    cta_tags: string;
  };
  
  // Home Page
  home: {
    latest_articles: string;
    view_all: string;
    about_title: string;
    about_text_1: string;
    about_text_2: string;
    about_text_3: string;
    read_full_story: string;
    pixel_perfect: string;
    why_retro: string;
    nostalgia_title: string;
    nostalgia_desc: string;
    creativity_title: string;
    creativity_desc: string;
    timeless_title: string;
    timeless_desc: string;
  };
  
  // Footer
  footer: {
    about: string;
    about_text: string;
    links: string;
    follow: string;
    copyright: string;
    crafted_with: string;
    powered_by: string;
    pixel_perfect: string;
  };
  
  // Search
  search: {
    placeholder: string;
    search_button: string;
    results_found: string;
    no_results: string;
  };
  
  // Tags
  tags: {
    title: string;
    total_tags: string;
    total_articles: string;
    average: string;
  };
  
  // Article
  article: {
    published: string;
    reading_time: string;
    category: string;
    previous: string;
    next: string;
    table_of_contents: string;
  };
}

export const translations: Record<Language, Translations> = {
  zh: {
    nav: {
      home: '主页',
      blog: '博客',
      about: '关于',
      contact: '联系',
      tags: '标签',
    },
    hero: {
      title: '8-BIT 复古',
      subtitle: '欢迎来到过去的未来',
      description: '一个致力于复古计算、8-bit 美学和怀旧与现代科技交融的个人博客。深入探索经典系统、像素艺术和数字文化的文章。',
      cta_read: '开始阅读',
      cta_tags: '浏览标签',
    },
    home: {
      latest_articles: '最新文章',
      view_all: '查看所有文章',
      about_title: '关于本博客',
      about_text_1: '欢迎来到 8-Bit 复古科技博客，这里是怀旧与创新的交汇点。本博客致力于探索复古计算的丰富历史、像素艺术和定义数字文化的永恒美学。',
      about_text_2: '从经典游戏机到古董计算机系统，我们庆祝塑造我们数字世界的技术。我们的文章深入探讨模拟、游戏开发、像素艺术技术以及复古美学在现代设计中的文化意义。',
      about_text_3: '无论您是经验丰富的复古爱好者还是刚刚发现 8-bit 图形的魅力，您都会在这里找到启发和教育。',
      read_full_story: '阅读完整故事',
      pixel_perfect: '像素完美设计',
      why_retro: '为什么是复古？',
      nostalgia_title: '怀旧',
      nostalgia_desc: '体验早期计算机时代设计的魅力与简洁。',
      creativity_title: '创意',
      creativity_desc: '限制激发创新。探索在约束中的创意解决方案。',
      timeless_title: '永恒',
      timeless_desc: '复古美学超越潮流。它们永远都是酷的。',
    },
    footer: {
      about: '关于',
      about_text: '一个复古灵感的个人博客，庆祝 8-bit 美学和数字怀旧。像素完美设计与现代互联网标准的结合。',
      links: '链接',
      follow: '关注',
      copyright: '8-BIT 复古科技博客。所有像素保留。',
      crafted_with: '用 ❤ 和怀旧精心编织',
      powered_by: '由 NEXT.JS + TAILWIND CSS + 复古氛围驱动',
      pixel_perfect: '像素完美。永远如此。',
    },
    search: {
      placeholder: '搜索文章...',
      search_button: '搜索',
      results_found: '找到 {count} 个结果',
      no_results: '未找到匹配的文章',
    },
    tags: {
      title: '标签分类',
      total_tags: '总标签数',
      total_articles: '总文章数',
      average: '平均值',
    },
    article: {
      published: '发布于',
      reading_time: '阅读时间',
      category: '分类',
      previous: '上一篇',
      next: '下一篇',
      table_of_contents: '目录导航',
    },
  },
  en: {
    nav: {
      home: 'HOME',
      blog: 'BLOG',
      about: 'ABOUT',
      contact: 'CONTACT',
      tags: 'TAGS',
    },
    hero: {
      title: '8-BIT RETRO',
      subtitle: 'WELCOME TO THE FUTURE OF THE PAST',
      description: 'A personal blog dedicated to retro computing, 8-bit aesthetics, and the intersection of nostalgia and modern technology. Dive into articles about classic systems, pixel art, and digital culture.',
      cta_read: 'START READING',
      cta_tags: 'BROWSE TAGS',
    },
    home: {
      latest_articles: 'LATEST ARTICLES',
      view_all: 'VIEW ALL ARTICLES',
      about_title: 'ABOUT THIS BLOG',
      about_text_1: 'Welcome to 8-Bit Retro Tech Blog, where nostalgia meets innovation. This space is dedicated to exploring the rich history of retro computing, pixel art, and the timeless aesthetics that defined digital culture.',
      about_text_2: 'From classic game consoles to vintage computer systems, we celebrate the technology that shaped our digital world. Our articles dive deep into emulation, game development, pixel art techniques, and the cultural significance of retro aesthetics in modern design.',
      about_text_3: 'Whether you\'re a seasoned retro enthusiast or just discovering the charm of 8-bit graphics, you\'ll find something to inspire and educate you here.',
      read_full_story: 'READ FULL STORY',
      pixel_perfect: 'PIXEL PERFECT DESIGN',
      why_retro: 'WHY RETRO?',
      nostalgia_title: 'NOSTALGIA',
      nostalgia_desc: 'Experience the charm and simplicity of early computing era design.',
      creativity_title: 'CREATIVITY',
      creativity_desc: 'Limitations breed innovation. Explore creative solutions within constraints.',
      timeless_title: 'TIMELESS',
      timeless_desc: 'Retro aesthetics transcend trends. They\'re forever cool.',
    },
    footer: {
      about: 'ABOUT',
      about_text: 'A retro-inspired personal blog celebrating 8-bit aesthetics and digital nostalgia. Pixel-perfect design meets modern web standards.',
      links: 'LINKS',
      follow: 'FOLLOW',
      copyright: '8-BIT RETRO TECH BLOG. ALL PIXELS RESERVED.',
      crafted_with: 'CRAFTED WITH ❤ AND NOSTALGIA',
      powered_by: 'POWERED BY NEXT.JS + TAILWIND CSS + RETRO VIBES',
      pixel_perfect: 'PIXEL PERFECT. ALWAYS.',
    },
    search: {
      placeholder: 'Search articles...',
      search_button: 'SEARCH',
      results_found: 'Found {count} results',
      no_results: 'No articles found',
    },
    tags: {
      title: 'TAGS',
      total_tags: 'TOTAL TAGS',
      total_articles: 'TOTAL ARTICLES',
      average: 'AVERAGE',
    },
    article: {
      published: 'Published',
      reading_time: 'Reading time',
      category: 'Category',
      previous: 'PREVIOUS',
      next: 'NEXT',
      table_of_contents: 'TABLE OF CONTENTS',
    },
  },
};

/**
 * Get translation string
 * @param lang Language code
 * @param key Translation key (e.g., 'nav.home')
 * @returns Translated string
 */
export function t(lang: Language, key: string): string {
  const keys = key.split('.');
  let value: any = translations[lang];
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return key; // Return key if translation not found
    }
  }
  
  return typeof value === 'string' ? value : key;
}
