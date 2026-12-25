import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import type { BlogPost, CatalogItem, CmsPage, RouteView } from '../types';

interface SearchModalProps {
  open: boolean;
  pages: CmsPage[];
  items: CatalogItem[];
  posts: BlogPost[];
  onClose: () => void;
  onNavigate: (view: RouteView) => void;
}

export function SearchModal({
  open,
  pages,
  items,
  posts,
  onClose,
  onNavigate,
}: SearchModalProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: { label: string; kind: string; subtitle: string; view: RouteView }[] = [];

    pages
      .filter((p) => p.published)
      .forEach((p) => {
        if (
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.heroHeadline.toLowerCase().includes(q) ||
          p.bodyContent.toLowerCase().includes(q)
        ) {
          list.push({
            label: p.title,
            kind: p.category === 'service' ? 'Service' : 'Page',
            subtitle: p.heroSubtitle || p.seoDescription,
            view: { kind: 'page', slug: p.slug },
          });
        }
      });

    items
      .filter((i) => i.published)
      .forEach((i) => {
        if (
          !q ||
          i.title.toLowerCase().includes(q) ||
          i.materialType.toLowerCase().includes(q) ||
          i.subtitle.toLowerCase().includes(q)
        ) {
          list.push({
            label: i.title,
            kind: 'Material',
            subtitle: `${i.category} · ${i.subtitle}`,
            view: { kind: 'materials' },
          });
        }
      });

    posts
      .filter((b) => b.published)
      .forEach((b) => {
        if (
          !q ||
          b.title.toLowerCase().includes(q) ||
          b.excerpt.toLowerCase().includes(q)
        ) {
          list.push({
            label: b.title,
            kind: 'Blog',
            subtitle: b.publishedDate,
            view: { kind: 'blog-post', slug: b.slug },
          });
        }
      });

    return list.slice(0, 12);
  }, [query, pages, items, posts]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2C1F1A]/60 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E6DBD0] rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden text-[#2C1F1A]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-6 py-4 border-b border-[#EFE6DD]">
          <Search className="w-4 h-4 text-[#8B5734] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services, copper, steel, pages, or guides..."
            className="w-full bg-transparent text-[#2C1F1A] text-sm placeholder:text-[#9A877B] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="text-[#6E594D] hover:text-[#2C1F1A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#EFE6DD]">
          {results.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[#6E594D]">
              No matching results found.
            </div>
          ) : (
            results.map((r, idx) => (
              <button
                key={`${r.kind}-${r.label}-${idx}`}
                type="button"
                onClick={() => {
                  onNavigate(r.view);
                  onClose();
                }}
                className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FAF5F0] transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#8B5734]">{r.kind}</div>
                  <div className="text-sm font-bold text-[#2C1F1A] truncate mt-0.5">
                    {r.label}
                  </div>
                  {r.subtitle && (
                    <div className="text-xs text-[#6E594D] truncate mt-0.5">
                      {r.subtitle}
                    </div>
                  )}
                </div>
                <ArrowRight className="w-4 h-4 text-[#A96F47] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
