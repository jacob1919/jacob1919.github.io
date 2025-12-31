import { Github, Twitter, Mail } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/translations';

/**
 * Footer Component - Retro 8-Bit Style
 * Design: Pixel borders, green screen text, social links
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { language } = useLanguage();

  const socialLinks = [
    {
      icon: Github,
      href: '#',
      label: 'GitHub',
    },
    {
      icon: Twitter,
      href: '#',
      label: 'Twitter',
    },
    {
      icon: Mail,
      href: '#',
      label: 'Email',
    },
  ];

  return (
    <footer className="bg-retro-dark border-t-4 border-retro-green mt-16" style={{marginTop: '833px', height: '426px'}}>
      <div className="container py-12" style={{marginTop: '-9px'}}>
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* About Section */}
          <div className="space-y-4">
            <h3 className="text-retro-green text-lg">{t(language, 'footer.about')}</h3>
            <p className="text-retro-green-light text-sm leading-relaxed">
              {t(language, 'footer.about_text')}
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-retro-green text-lg">{t(language, 'footer.links')}</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/" className="link-retro">
                  &gt; {t(language, 'nav.home')}
                </a>
              </li>
              <li>
                <a href="/blog" className="link-retro">
                  &gt; {t(language, 'nav.blog')}
                </a>
              </li>
              <li>
                <a href="/about" className="link-retro">
                  &gt; {t(language, 'nav.about')}
                </a>
              </li>
              <li>
                <a href="/contact" className="link-retro">
                  &gt; {t(language, 'nav.contact')}
                </a>
              </li>
            </ul>
          </div>

          {/* Social Links */}
          <div className="space-y-4">
            <h3 className="text-retro-green text-lg">{t(language, 'footer.follow')}</h3>
            <div className="flex gap-4">
              {socialLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    aria-label={link.label}
                    className="
                      p-2 border-2 border-retro-green text-retro-green
                      hover:bg-retro-green hover:text-retro-dark
                      transition-all duration-150
                    "
                  >
                    <Icon size={20} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t-2 border-green-900 my-8" />

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-retro-green-light">
          <p>
            © {currentYear} {t(language, 'footer.copyright')}
          </p>
          <p>
            {t(language, 'footer.crafted_with')}
          </p>
        </div>

        {/* Retro Signature */}
        <div className="mt-6 pt-6 border-t-2 border-green-900 text-center text-xs text-retro-green-light font-mono">
          <p>&gt; {t(language, 'footer.powered_by')}</p>
          <p>&gt; {t(language, 'footer.pixel_perfect')}</p>
        </div>
      </div>
    </footer>
  );
}
