import { getSiteConfig } from "@/lib/content";
import { useEffect } from "react";

export function usePageTitle(pageTitle?: string, description?: string) {
  useEffect(() => {
    const site = getSiteConfig();
    document.title = pageTitle ? `${pageTitle} · ${site.title}` : site.title;

    if (description) {
      let meta = document.querySelector<HTMLMetaElement>(
        'meta[name="description"]'
      );
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "description";
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
  }, [pageTitle, description]);
}
