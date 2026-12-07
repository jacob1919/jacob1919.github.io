import { getSiteConfig } from "@/lib/content";
import { Github, Globe, Mail } from "lucide-react";

function normalizeEmailHref(email: string): string {
  return email.startsWith("mailto:") ? email : `mailto:${email}`;
}

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const site = getSiteConfig();
  const contact = site.contact;

  return (
    <footer className="border-t border-retro-border bg-retro-chrome mt-16">
      <div className="container py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-retro-dim">
        <p>
          © {currentYear} {site.author}
        </p>

        {contact && (contact.github || contact.email || contact.website) && (
          <div className="flex items-center gap-2">
            {contact.github && (
              <a
                href={contact.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="p-1.5 border border-retro-border text-retro-green-light hover:text-retro-green hover:border-retro-green transition-colors"
              >
                <Github size={14} />
              </a>
            )}
            {contact.email && (
              <a
                href={normalizeEmailHref(contact.email)}
                aria-label="Email"
                className="p-1.5 border border-retro-border text-retro-green-light hover:text-retro-green hover:border-retro-green transition-colors"
              >
                <Mail size={14} />
              </a>
            )}
            {contact.website && (
              <a
                href={contact.website}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Website"
                className="p-1.5 border border-retro-border text-retro-green-light hover:text-retro-green hover:border-retro-green transition-colors"
              >
                <Globe size={14} />
              </a>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
