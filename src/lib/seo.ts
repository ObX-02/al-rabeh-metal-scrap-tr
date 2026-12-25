import type { SiteSettings } from '../types';

export interface PageSeoPayload {
  title: string;
  description: string;
  keywords?: string;
  ogImage?: string;
  canonical?: string;
  robots?: string;
  schemaType?: string;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function applyDocumentSeo(seo: PageSeoPayload, settings: SiteSettings) {
  const title = seo.title || settings.defaultMetaTitle;
  const description = seo.description || settings.defaultMetaDescription;
  const keywords = seo.keywords || settings.defaultKeywords;
  const ogImage = seo.ogImage || settings.defaultOgImage;
  const canonical = seo.canonical || `${window.location.origin}${window.location.pathname}`;
  const robots = seo.robots || 'index, follow';

  document.title = title;
  setMeta('name', 'description', description);
  setMeta('name', 'keywords', keywords);
  setMeta('name', 'robots', robots);

  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:site_name', settings.businessName);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', canonical);
  if (ogImage) setMeta('property', 'og:image', ogImage);

  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  if (ogImage) setMeta('name', 'twitter:image', ogImage);

  setCanonical(canonical);

  const schemaEl = document.getElementById('ld-json-schema');
  const structuredData =
    seo.schemaType && seo.schemaType !== 'WebPage'
      ? {
          '@context': 'https://schema.org',
          '@type': seo.schemaType,
          name: title,
          description,
          url: canonical,
          provider: {
            '@type': 'LocalBusiness',
            name: settings.businessName,
            email: settings.email,
            telephone: settings.phone || undefined,
            address: {
              '@type': 'PostalAddress',
              streetAddress: settings.address,
              addressLocality: 'Sharjah',
              addressCountry: 'AE',
            },
            founder: {
              '@type': 'Person',
              name: settings.ownerName,
            },
            hasMap: settings.mapsUrl,
          },
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          name: settings.businessName,
          description,
          url: canonical,
          email: settings.email,
          telephone: settings.phone || undefined,
          founder: {
            '@type': 'Person',
            name: settings.ownerName,
          },
          address: {
            '@type': 'PostalAddress',
            streetAddress: settings.address,
            addressLocality: 'Sharjah',
            addressCountry: 'AE',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: settings.lat,
            longitude: settings.lng,
          },
          hasMap: settings.mapsUrl,
          openingHours: settings.workingHours,
        };

  if (schemaEl) {
    schemaEl.textContent = JSON.stringify(structuredData, null, 2);
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}
