import { useEffect } from 'react';
import { withBasePath } from '../context/routerUtils.ts';

export interface PageMetaInput {
  title: string;
  description: string;
  canonicalPath: string;
  noindex?: boolean;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
}

export function usePageMetadata(meta: PageMetaInput) {
  useEffect(() => {
    document.title = meta.title;

    const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
      let tag = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.content = content;
    };

    setMetaTag('name', 'description', meta.description);
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow');

    const resolvedCanonicalPath = withBasePath(
      meta.canonicalPath,
      import.meta.env.BASE_URL || '/',
    );
    const canonicalUrl = `${window.location.origin}${resolvedCanonicalPath}`;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const scriptId = 'toolspace-jsonld';
    let jsonLdScript = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (meta.structuredData) {
      if (!jsonLdScript) {
        jsonLdScript = document.createElement('script');
        jsonLdScript.id = scriptId;
        jsonLdScript.type = 'application/ld+json';
        document.head.appendChild(jsonLdScript);
      }
      jsonLdScript.textContent = JSON.stringify(meta.structuredData);
    } else if (jsonLdScript) {
      jsonLdScript.remove();
    }
  }, [meta.title, meta.description, meta.canonicalPath, meta.noindex, meta.structuredData]);
}
