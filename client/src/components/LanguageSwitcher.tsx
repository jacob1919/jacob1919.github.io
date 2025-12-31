import { useLanguage } from '@/contexts/LanguageContext';

/**
 * Language Switcher Component - Retro 8-Bit Style
 * Allows users to toggle between Chinese and English
 */
export default function LanguageSwitcher() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      onClick={toggleLanguage}
      className="
        px-3 py-2 text-retro-green border-2 border-retro-green
        hover:bg-retro-green hover:text-retro-dark
        transition-all duration-150 font-mono text-sm
        rounded-none
      "
      aria-label="Toggle language"
      title={language === 'zh' ? 'Switch to English' : '切换到中文'}
    >
      {language === 'zh' ? 'EN' : '中'}
    </button>
  );
}
