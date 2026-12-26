import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Languages, Menu, Search, X } from 'lucide-react';
import { getLocalizedPageLabel } from '../lib/autoTranslate';
import { useLanguage } from '../lib/i18n';
import { handleRouteAnchorClick, viewToPath } from '../lib/routes';
import type { CmsPage, RouteView, SiteSettings } from '../types';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  settings: SiteSettings;
  pages: CmsPage[];
  route: RouteView;
  onNavigate: (view: RouteView) => void;
  onOpenSearch: () => void;
  onOpenQuote: () => void;
}

export function Header({
  pages,
  route,
  onNavigate,
  onOpenSearch,
  onOpenQuote,
}: HeaderProps) {
  const { lang, toggleLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const servicePages = pages
    .filter((p) => p.published && (p.category === 'service' || p.showInServicesMenu))
    .sort((a, b) => a.order - b.order);

  const customNavPages = pages
    .filter((p) => p.published && p.category === 'custom' && p.showInNav)
    .sort((a, b) => a.order - b.order);

  const linkClick = (e: React.MouseEvent<HTMLAnchorElement>, view: RouteView) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      setServicesOpen(false);
      setMobileOpen(false);
    }
    handleRouteAnchorClick(e, view, onNavigate);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#E6DBD0] shadow-[0_4px_24px_rgba(44,31,26,0.06)]'
          : 'bg-[#FAF5F0]/80 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-[1380px] mx-auto h-16 md:h-20 px-5 md:px-10 flex items-center justify-between gap-6">
        {/* Zone 1: Custom Brand Logo */}
        <a
          href="/"
          onClick={(e) => linkClick(e, { kind: 'home' })}
          className="shrink-0 hover:opacity-85 transition-opacity"
          aria-label="AL RABEH METAL SCRAP TR home"
        >
          <BrandLogo />
        </a>

        {/* Zone 2: Clean single-line navigation links using real URLs */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#57453B]">
          <a
            href={viewToPath({ kind: 'home' }, pages)}
            onClick={(e) => linkClick(e, { kind: 'home' })}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#2C1F1A] ${
              route.kind === 'home' ? 'text-[#2C1F1A] font-semibold' : ''
            }`}
          >
            {t('Home', 'الرئيسية')}
          </a>

          <a
            href={viewToPath({ kind: 'page', slug: 'about' }, pages)}
            onClick={(e) => linkClick(e, { kind: 'page', slug: 'about' })}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#2C1F1A] ${
              route.kind === 'page' && route.slug === 'about'
                ? 'text-[#2C1F1A] font-semibold'
                : ''
            }`}
          >
            {t('About Us', 'من نحن')}
          </a>

          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              aria-expanded={servicesOpen}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#2C1F1A] ${
                route.kind === 'services' ||
                (route.kind === 'page' &&
                  servicePages.some((sp) => sp.slug === route.slug))
                  ? 'text-[#2C1F1A] font-semibold'
                  : ''
              }`}
            >
              <span>{t('Services', 'خدماتنا')}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  servicesOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {servicesOpen && (
              <div className="absolute start-0 top-full pt-3 w-64 z-50">
                <div className="bg-white border border-[#E6DBD0] rounded-2xl shadow-[0_18px_40px_rgba(44,31,26,0.12)] py-2 overflow-hidden">
                  <a
                    href={viewToPath({ kind: 'services' }, pages)}
                    onClick={(e) => linkClick(e, { kind: 'services' })}
                    className="block w-full text-start px-4 py-2.5 text-sm font-semibold text-[#2C1F1A] hover:bg-[#FAF5F0] transition-colors border-b border-[#EFE6DD]"
                  >
                    {t('All Services', 'جميع الخدمات')}
                  </a>
                  {servicePages.map((sp) => {
                    const view: RouteView = { kind: 'page', slug: sp.slug };
                    return (
                      <a
                        key={sp.id}
                        href={viewToPath(view, pages)}
                        onClick={(e) => linkClick(e, view)}
                        className="block w-full text-start px-4 py-2.5 text-sm text-[#57453B] hover:text-[#2C1F1A] hover:bg-[#FAF5F0] transition-colors"
                      >
                        {getLocalizedPageLabel(sp, lang)}
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <a
            href={viewToPath({ kind: 'materials' }, pages)}
            onClick={(e) => linkClick(e, { kind: 'materials' })}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#2C1F1A] ${
              route.kind === 'materials' ? 'text-[#2C1F1A] font-semibold' : ''
            }`}
          >
            {t('Materials', 'المواد')}
          </a>

          <a
            href={viewToPath({ kind: 'blog' }, pages)}
            onClick={(e) => linkClick(e, { kind: 'blog' })}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#2C1F1A] ${
              route.kind === 'blog' || route.kind === 'blog-post'
                ? 'text-[#2C1F1A] font-semibold'
                : ''
            }`}
          >
            {t('Blog', 'المدونة')}
          </a>

          {customNavPages.slice(0, 2).map((cp) => {
            const view: RouteView = { kind: 'page', slug: cp.slug };
            return (
              <a
                key={cp.id}
                href={viewToPath(view, pages)}
                onClick={(e) => linkClick(e, view)}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#2C1F1A] truncate max-w-[120px] ${
                  route.kind === 'page' && route.slug === cp.slug
                    ? 'text-[#2C1F1A] font-semibold'
                    : ''
                }`}
              >
                {getLocalizedPageLabel(cp, lang)}
              </a>
            );
          })}

          <a
            href={viewToPath({ kind: 'contact' }, pages)}
            onClick={(e) => linkClick(e, { kind: 'contact' })}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#2C1F1A] ${
              route.kind === 'contact' ? 'text-[#2C1F1A] font-semibold' : ''
            }`}
          >
            {t('Contact', 'تواصل')}
          </a>
        </nav>

        {/* Zone 3: Language Switcher + Search + Quote/Photo Form Button */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={t('Switch to Arabic', 'التبديل إلى الإنجليزية')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#2C1F1A] bg-white border border-[#E6DBD0] hover:border-[#A96F47] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <Languages className="w-3.5 h-3.5 text-[#A96F47]" />
            <span>{lang === 'en' ? 'العربية' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t('Search site', 'بحث في الموقع')}
            className="p-2 rounded-full text-[#57453B] hover:text-[#2C1F1A] hover:bg-[#F3EAE1] transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenQuote}
            className="hidden sm:inline-flex items-center px-5 py-2.5 text-xs md:text-sm font-semibold text-white bg-[#A96F47] hover:bg-[#8B5734] rounded-full shadow-[0_6px_18px_rgba(169,111,71,0.28)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('Get Free Quote', 'اطلب تسعيرة مجانية')}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-full text-[#2C1F1A] hover:bg-[#F3EAE1] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#E6DBD0] px-6 py-6 space-y-4 max-h-[82vh] overflow-y-auto shadow-xl">
          <a
            href={viewToPath({ kind: 'home' }, pages)}
            onClick={(e) => linkClick(e, { kind: 'home' })}
            className="block w-full text-start text-base font-semibold text-[#2C1F1A] py-1"
          >
            {t('Home', 'الرئيسية')}
          </a>
          <a
            href={viewToPath({ kind: 'page', slug: 'about' }, pages)}
            onClick={(e) => linkClick(e, { kind: 'page', slug: 'about' })}
            className="block w-full text-start text-base font-medium text-[#57453B] py-1"
          >
            {t('About Us', 'من نحن')}
          </a>
          <div className="border-y border-[#EFE6DD] py-3 space-y-2">
            <a
              href={viewToPath({ kind: 'services' }, pages)}
              onClick={(e) => linkClick(e, { kind: 'services' })}
              className="block w-full text-start text-base font-semibold text-[#2C1F1A] py-1"
            >
              {t('Services', 'خدماتنا')}
            </a>
            <div className="ps-4 space-y-2">
              {servicePages.map((sp) => {
                const view: RouteView = { kind: 'page', slug: sp.slug };
                return (
                  <a
                    key={sp.id}
                    href={viewToPath(view, pages)}
                    onClick={(e) => linkClick(e, view)}
                    className="block w-full text-start text-sm text-[#6E594D] hover:text-[#2C1F1A] py-1"
                  >
                    {getLocalizedPageLabel(sp, lang)}
                  </a>
                );
              })}
            </div>
          </div>
          <a
            href={viewToPath({ kind: 'materials' }, pages)}
            onClick={(e) => linkClick(e, { kind: 'materials' })}
            className="block w-full text-start text-base font-medium text-[#57453B] py-1"
          >
            {t('Materials', 'المواد')}
          </a>
          <a
            href={viewToPath({ kind: 'blog' }, pages)}
            onClick={(e) => linkClick(e, { kind: 'blog' })}
            className="block w-full text-start text-base font-medium text-[#57453B] py-1"
          >
            {t('Blog', 'المدونة')}
          </a>
          {customNavPages.map((cp) => {
            const view: RouteView = { kind: 'page', slug: cp.slug };
            return (
              <a
                key={cp.id}
                href={viewToPath(view, pages)}
                onClick={(e) => linkClick(e, view)}
                className="block w-full text-start text-base font-medium text-[#57453B] py-1"
              >
                {getLocalizedPageLabel(cp, lang)}
              </a>
            );
          })}
          <a
            href={viewToPath({ kind: 'contact' }, pages)}
            onClick={(e) => linkClick(e, { kind: 'contact' })}
            className="block w-full text-start text-base font-medium text-[#57453B] py-1"
          >
            {t('Contact', 'تواصل')}
          </a>
          <div className="pt-3 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenQuote();
              }}
              className="w-full py-3 text-sm font-semibold text-white bg-[#A96F47] rounded-full hover:bg-[#8B5734] transition-colors cursor-pointer"
            >
              {t('Get Free Quote', 'اطلب تسعيرة مجانية')}
            </button>
            <a
              href={viewToPath({ kind: 'admin' }, pages)}
              onClick={(e) => linkClick(e, { kind: 'admin' })}
              className="w-full py-2 text-center text-xs text-[#6E594D] hover:text-[#2C1F1A]"
            >
              {t('Admin Dashboard', 'لوحة التحكم')}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
