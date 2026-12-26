import type { CmsPage, RouteView } from '../types';

/**
 * Determines whether a published page should appear in the Services dropdown,
 * All Services index, and Footer Services column.
 * Includes custom pages automatically unless explicitly placed only in top nav.
 */
export function isServiceMenuPage(p: CmsPage): boolean {
  if (!p.published) return false;
  return p.category === 'service' || p.showInServicesMenu || (p.category === 'custom' && !p.showInNav);
}

/**
 * Parses either a clean History API pathname (e.g. "/services/copper-scrap")
 * or a legacy hash route (e.g. "#/services/copper-scrap") into a RouteView.
 */
export function parseCurrentRoute(): RouteView {
  const hashRaw = window.location.hash.replace(/^#\/?/, '').trim();
  const pathRaw = window.location.pathname.replace(/^\/+|\/+$/g, '').trim();
  const raw = hashRaw || pathRaw;

  if (!raw) return { kind: 'home' };
  if (raw === 'admin') return { kind: 'admin' };
  if (raw === 'services') return { kind: 'services' };
  if (raw === 'materials') return { kind: 'materials' };
  if (raw === 'blog') return { kind: 'blog' };
  if (raw === 'contact') return { kind: 'contact' };
  if (raw.startsWith('services/')) {
    return { kind: 'page', slug: raw.replace(/^services\//, '') };
  }
  if (raw.startsWith('page/')) {
    return { kind: 'page', slug: raw.replace(/^page\//, '') };
  }
  if (raw.startsWith('blog/')) {
    return { kind: 'blog-post', slug: raw.replace(/^blog\//, '') };
  }
  return { kind: 'page', slug: raw };
}

/**
 * Converts a RouteView to a clean browser URL path (e.g. "/services/copper-scrap").
 */
export function viewToPath(view: RouteView, pages: CmsPage[] = []): string {
  switch (view.kind) {
    case 'home':
      return '/';
    case 'admin':
      return '/admin';
    case 'services':
      return '/services';
    case 'materials':
      return '/materials';
    case 'blog':
      return '/blog';
    case 'blog-post':
      return `/blog/${view.slug}`;
    case 'contact':
      return '/contact';
    case 'page': {
      const target = pages.find((p) => p.slug === view.slug);
      if (target && (target.category === 'service' || target.showInServicesMenu)) {
        return `/services/${view.slug}`;
      }
      return `/${view.slug}`;
    }
  }
}

/**
 * Safe anchor click handler that allows middle-click / Ctrl+click / Cmd+click
 * to open the link's real URL in a new tab, while handling normal left-clicks
 * via SPA History pushState navigation.
 */
export function handleRouteAnchorClick(
  e: React.MouseEvent<HTMLAnchorElement>,
  view: RouteView,
  onNavigate: (view: RouteView) => void,
) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }
  e.preventDefault();
  onNavigate(view);
}
