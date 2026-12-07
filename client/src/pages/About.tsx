import { getAllCategoriesUI } from "@/lib/categories";
import { getAllReviews, getSiteConfig } from "@/lib/content";
import { usePageTitle } from "@/lib/usePageTitle";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Globe,
  Mail,
  Star,
} from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

function stripMailto(value: string): string {
  return value.replace(/^mailto:/i, "");
}

function formatDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

export default function About() {
  usePageTitle("精神世界");

  const site = getSiteConfig();
  const reviews = getAllReviews();
  const categories = getAllCategoriesUI();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const contact = site.contact;
  const emailAddress = contact?.email ? stripMailto(contact.email) : "";
  const extraLinks = (contact?.links ?? []).filter(l => l.label && l.url);
  const hasContact = Boolean(
    emailAddress ||
      contact?.github ||
      contact?.twitter ||
      contact?.website ||
      extraLinks.length > 0
  );

  const handleCopyEmail = async () => {
    if (!emailAddress) return;
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Clipboard may be unavailable
    }
  };

  return (
    <main className="py-10 md:py-14">
      <div className="container space-y-10">
        {hasContact && (
          <section className="terminal-panel p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-retro-body">
                  联系方式
                </h1>
                {contact?.note && (
                  <p className="text-xs md:text-sm text-retro-green-light mt-1.5">
                    {contact.note}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                {emailAddress && (
                  <div className="inline-flex items-center border border-retro-border bg-retro-dark">
                    <a
                      href={`mailto:${emailAddress}`}
                      className="inline-flex items-center gap-2 px-3 py-2 text-retro-green-light hover:text-retro-green transition-colors"
                    >
                      <Mail size={14} className="text-retro-green" />
                      <span>{emailAddress}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="复制邮箱地址"
                      className="px-2.5 py-2 border-l border-retro-border text-retro-dim hover:text-retro-green transition-colors"
                    >
                      {copiedEmail ? (
                        <Check size={13} className="text-retro-green" />
                      ) : (
                        <Copy size={13} />
                      )}
                    </button>
                  </div>
                )}

                {contact?.github && (
                  <a
                    href={contact.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 border border-retro-border bg-retro-dark text-retro-green-light hover:text-retro-green hover:border-retro-green transition-colors"
                  >
                    <Github size={14} className="text-retro-green" />
                    <span>{formatDisplayUrl(contact.github)}</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}

                {contact?.twitter && (
                  <a
                    href={contact.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 border border-retro-border bg-retro-dark text-retro-green-light hover:text-retro-green hover:border-retro-green transition-colors"
                  >
                    <span>X / Twitter</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}

                {contact?.website && (
                  <a
                    href={contact.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 border border-retro-border bg-retro-dark text-retro-green-light hover:text-retro-green hover:border-retro-green transition-colors"
                  >
                    <Globe size={14} className="text-retro-green" />
                    <span>{formatDisplayUrl(contact.website)}</span>
                    <ArrowUpRight size={12} />
                  </a>
                )}

                {extraLinks.map(link => (
                  <a
                    key={`${link.label}-${link.url}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-retro-border bg-retro-dark text-retro-green-light hover:text-retro-green hover:border-retro-green transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight size={12} />
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl md:text-2xl font-bold text-retro-body">
              精神世界
            </h2>
            <span className="text-xs text-retro-dim">
              共 {reviews.length} 篇
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map(category => {
              const Icon = category.Icon;
              const items = reviews.filter(r => r.category === category.id);
              const latest = items[0];

              return (
                <Link
                  key={category.id}
                  href={`/about/${encodeURIComponent(category.id)}`}
                  className="card-retro group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 border ${category.accentClass}`}>
                          <Icon size={20} />
                        </div>
                        <h3 className="text-lg font-bold text-retro-body group-hover:text-retro-green transition-colors">
                          {category.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-retro-green-light">
                        <span>{items.length} 篇</span>
                        <ArrowRight
                          size={15}
                          className="text-retro-green group-hover:translate-x-1 transition-transform"
                        />
                      </div>
                    </div>

                    {category.description && (
                      <p className="text-xs md:text-sm text-retro-green-light mb-5">
                        {category.description}
                      </p>
                    )}
                  </div>

                  {latest ? (
                    <div className="pt-4 border-t border-retro-border bg-retro-dark/60 -mx-5 -mb-5 p-4">
                      <div className="flex items-center justify-between text-[11px] text-retro-dim mb-1">
                        <span>最近收录</span>
                        {latest.rating > 0 && (
                          <span className="inline-flex items-center gap-1 text-retro-amber font-semibold">
                            <Star size={11} className="fill-current" />
                            {latest.rating}/10
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-retro-body truncate">
                        {latest.title}
                      </div>
                      <div className="text-xs text-retro-green-light line-clamp-1 mt-1">
                        {latest.excerpt}
                      </div>
                    </div>
                  ) : (
                    <div className="pt-4 border-t border-retro-border text-xs text-retro-dim">
                      暂无条目
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
