import { useEffect, useState } from 'react';
import { ARABIC_BLOG, ARABIC_CATALOG, ARABIC_PAGES } from '../data/arabicContent';
import type { BlogPost, CatalogItem, CmsPage } from '../types';
import type { Lang } from './i18n';

const CACHE_KEY = 'alrabeh_tr_cache_v1';

function readCache(): Record<string, string> {
  try {
    return JSON.parse(window.localStorage.getItem(CACHE_KEY) || '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

function writeCache(cache: Record<string, string>) {
  try {
    const entries = Object.entries(cache);
    const trimmed = entries.length > 250 ? Object.fromEntries(entries.slice(-200)) : cache;
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Translates English text to Arabic via MyMemory public endpoint with localStorage caching
 * and safe timeout fallback so the UI never hangs or fails offline.
 */
export async function autoTranslateEnToAr(text: string): Promise<string> {
  const input = (text || '').trim();
  if (!input) return '';
  // Skip if already predominantly Arabic
  if (/[\u0600-\u06FF]/.test(input) && !/[a-zA-Z]{4,}/.test(input)) {
    return input;
  }

  const cache = readCache();
  if (cache[input]) return cache[input];

  const chunks = input.length > 420 ? input.match(/.{1,420}(?:\s|$)/g) || [input] : [input];
  const results: string[] = [];

  for (const chunk of chunks.slice(0, 6)) {
    const part = chunk.trim();
    if (!part) continue;
    if (cache[part]) {
      results.push(cache[part]);
      continue;
    }
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 5000);
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(part)}&langpair=en|ar`;
      const res = await fetch(url, { signal: controller.signal });
      window.clearTimeout(timeout);
      if (!res.ok) {
        results.push(part);
        continue;
      }
      const json = (await res.json()) as { responseData?: { translatedText?: string } };
      const translated = (json.responseData?.translatedText || '').trim();
      if (translated && !translated.toUpperCase().includes('MYMEMORY WARNING')) {
        cache[part] = translated;
        results.push(translated);
      } else {
        results.push(part);
      }
    } catch {
      results.push(part);
    }
  }

  const finalOut = results.join(' ').trim() || input;
  cache[input] = finalOut;
  writeCache(cache);
  return finalOut;
}

/**
 * Returns instant static Arabic translation for built-in or manually translated pages,
 * and triggers background cached auto-translation for new English custom pages.
 */
export function useLocalizedPage(page: CmsPage, lang: Lang): CmsPage {
  const staticAr = ARABIC_PAGES[page.slug];
  const [autoAr, setAutoAr] = useState<Partial<CmsPage> | null>(null);

  useEffect(() => {
    let active = true;
    if (lang !== 'ar') {
      setAutoAr(null);
      return;
    }

    const needsTitle = !page.titleAr && !staticAr?.title;
    const needsNav = !page.navLabelAr && !staticAr?.navLabel;
    const needsHeadline = !page.heroHeadlineAr && !staticAr?.heroHeadline;
    const needsSubtitle = !page.heroSubtitleAr && !staticAr?.heroSubtitle && Boolean(page.heroSubtitle);
    const needsBody = !page.bodyContentAr && !staticAr?.bodyContent && Boolean(page.bodyContent);
    const needsHighlights =
      (!page.highlightsAr || page.highlightsAr.length === 0) &&
      !staticAr?.highlights &&
      Boolean(page.highlights?.length);

    if (!needsTitle && !needsNav && !needsHeadline && !needsSubtitle && !needsBody && !needsHighlights) {
      return;
    }

    void (async () => {
      const next: Partial<CmsPage> = {};
      if (needsTitle) next.titleAr = await autoTranslateEnToAr(page.title);
      if (needsNav) next.navLabelAr = await autoTranslateEnToAr(page.navLabel || page.title);
      if (needsHeadline) next.heroHeadlineAr = await autoTranslateEnToAr(page.heroHeadline);
      if (needsSubtitle) next.heroSubtitleAr = await autoTranslateEnToAr(page.heroSubtitle);
      if (needsBody) {
        const paras = page.bodyContent
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
          .slice(0, 6);
        const translatedParas: string[] = [];
        for (const p of paras) {
          translatedParas.push(await autoTranslateEnToAr(p));
        }
        next.bodyContentAr = translatedParas.join('\n\n');
      }
      if (needsHighlights) {
        const items: string[] = [];
        for (const h of (page.highlights || []).slice(0, 8)) {
          items.push(await autoTranslateEnToAr(h));
        }
        next.highlightsAr = items;
      }
      if (active) setAutoAr(next);
    })();

    return () => {
      active = false;
    };
  }, [page, lang, staticAr]);

  if (lang !== 'ar') return page;

  return {
    ...page,
    title: page.titleAr || staticAr?.title || autoAr?.titleAr || page.title,
    navLabel: page.navLabelAr || staticAr?.navLabel || autoAr?.navLabelAr || page.navLabel,
    heroHeadline:
      page.heroHeadlineAr || staticAr?.heroHeadline || autoAr?.heroHeadlineAr || page.heroHeadline,
    heroSubtitle:
      page.heroSubtitleAr || staticAr?.heroSubtitle || autoAr?.heroSubtitleAr || page.heroSubtitle,
    bodyContent:
      page.bodyContentAr || staticAr?.bodyContent || autoAr?.bodyContentAr || page.bodyContent,
    highlights:
      page.highlightsAr && page.highlightsAr.length > 0
        ? page.highlightsAr
        : staticAr?.highlights || autoAr?.highlightsAr || page.highlights,
  };
}

export function getLocalizedPageLabel(page: CmsPage, lang: Lang): string {
  if (lang !== 'ar') return page.navLabel || page.title;
  return page.navLabelAr || ARABIC_PAGES[page.slug]?.navLabel || page.navLabel || page.title;
}

export function getLocalizedCatalogItem(item: CatalogItem, lang: Lang): CatalogItem {
  if (lang !== 'ar') return item;
  const ar = ARABIC_CATALOG[item.slug];
  if (!ar) return item;
  return {
    ...item,
    title: ar.title,
    subtitle: ar.subtitle,
    gradeLabel: ar.gradeLabel,
    volumeLabel: ar.volumeLabel,
    pickupLabel: ar.pickupLabel,
    description: ar.description,
  };
}

export function getLocalizedBlogPost(post: BlogPost, lang: Lang): BlogPost {
  if (lang !== 'ar') return post;
  const ar = ARABIC_BLOG[post.slug];
  if (!ar) return post;
  return {
    ...post,
    title: ar.title,
    excerpt: ar.excerpt,
    content: ar.content,
    category: ar.category,
  };
}
