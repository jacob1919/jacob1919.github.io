import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/translations';
import { ChevronDown } from 'lucide-react';

export default function Hero() {
  const { language } = useLanguage();

  return (
    <section
      className="relative w-full h-screen flex items-center justify-center"
      style={{
        backgroundImage: 'url(/images/hero-bg-new.png)',
        backgroundSize: '110%',
        backgroundPosition: 'center top',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Overlay for text readability */}
      <div className="absolute inset-0 bg-retro-dark/40" />

      {/* Content - Empty to show background */}
      <div className="relative z-10 text-center px-4 max-w-4xl">
        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <ChevronDown size={32} className="text-retro-green" />
        </div>
      </div>
    </section>
  );
}
