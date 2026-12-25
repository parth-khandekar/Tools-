import { useEffect } from 'react';
import { withBasePath } from '../context/routerUtils.ts';

export interface PageMetaInput {
  title: string;
  description: string;
  canonicalPath: string;
  ogTitle?: string;
  ogDescription?: string;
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

    const baseUrl = import.meta.env.BASE_URL || '/';
    const resolvedCanonicalPath = withBasePath(meta.canonicalPath, baseUrl);
    const canonicalUrl = `${window.location.origin}${resolvedCanonicalPath}`;
    const socialImageUrl = `${window.location.origin}${withBasePath('/filerize-logo-horizontal.png', baseUrl)}`;
    const socialTitle = meta.ogTitle ?? meta.title;
    const socialDescription = meta.ogDescription ?? meta.description;

    setMetaTag('name', 'description', meta.description);
    setMetaTag('property', 'og:site_name', 'FileRize');
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:title', socialTitle);
    setMetaTag('property', 'og:description', socialDescription);
    setMetaTag('property', 'og:image', socialImageUrl);
    setMetaTag('property', 'og:image:alt', 'FileRize – Smart Tools. Simple Files.');
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', socialTitle);
    setMetaTag('name', 'twitter:description', socialDescription);
    setMetaTag('name', 'twitter:image', socialImageUrl);
    setMetaTag('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow');

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    for (const staleId of ['toolspace-jsonld', 'bitify-jsonld']) {
      document.getElementById(staleId)?.remove();
    }

    const scriptId = 'filerize-jsonld';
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
  }, [
    meta.title,
    meta.description,
    meta.canonicalPath,
    meta.ogTitle,
    meta.ogDescription,
    meta.noindex,
    meta.structuredData,
  ]);
}

