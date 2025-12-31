import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/translations';
import SearchBox from './SearchBox';
import { ChevronDown } from 'lucide-react';

export default function Hero() {
  const { language } = useLanguage();

  return (
    <section
      className="relative w-full min-h-screen bg-cover bg-center flex items-center justify-center"
      style={{
        backgroundImage: 'url(/images/hero-bg-new.png)',
        backgroundAttachment: 'fixed',
        paddingTop: '120px',
      }}
    >
      {/* Overlay for text readability */}
      <div className="absolute inset-0 bg-retro-dark/40" />

      {/* Content - Empty to show background */}
      <div className="relative z-10 text-center px-4 max-w-4xl">
        {/* Spacer to push content down */}
        <div className="h-96" />

        {/* Search Box - Positioned lower */}
        <div className="mb-12 max-w-md mx-auto">
          <SearchBox />
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <a href="#articles" className="btn-retro" style={{paddingRight: '25px', paddingLeft: '22px', marginRight: '-155px', marginLeft: '64px', height: '50px', marginTop: '43px', marginBottom: '-2px'}}>
            {t(language, 'hero.cta_read')}
          </a>
          <a href="/tags" className="btn-retro-outline" style={{marginRight: '26px', width: '150px', height: '50px', marginTop: '43px', marginLeft: '207px'}}>
            {t(language, 'hero.cta_tags')}
          </a>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <ChevronDown size={32} className="text-retro-green" />
        </div>
      </div>
    </section>
  );
}
