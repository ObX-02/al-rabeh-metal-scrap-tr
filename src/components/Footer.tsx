import { ExternalLink, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { SECONDARY_CONTACT } from '../data/defaultData';
import { getLocalizedPageLabel } from '../lib/autoTranslate';
import { useLanguage } from '../lib/i18n';
import { handleRouteAnchorClick, viewToPath } from '../lib/routes';
import type { CmsPage, GoogleBusinessProfile, RouteView, SiteSettings } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  settings: SiteSettings;
  pages: CmsPage[];
  googleProfile: GoogleBusinessProfile | null;
  onNavigate: (view: RouteView) => void;
  onOpenQuote: () => void;
}

export function Footer({
  settings,
  pages,
  googleProfile,
  onNavigate,
  onOpenQuote,
}: FooterProps) {
  const { lang, t } = useLanguage();
  const servicePages = pages
    .filter((p) => p.published && (p.category === 'service' || p.showInServicesMenu))
    .sort((a, b) => a.order - b.order);

  const customNavPages = pages
    .filter((p) => p.published && p.category === 'custom')
    .sort((a, b) => a.order - b.order);

  const livePhone =
    settings.phone ||
    googleProfile?.internationalPhoneNumber ||
    googleProfile?.nationalPhoneNumber ||
    '+971 504374360';

  const liveAddress = googleProfile?.formattedAddress || settings.address;
  const mapsLink = googleProfile?.googleMapsURI || settings.mapsUrl;

  const linkClick = (e: React.MouseEvent<HTMLAnchorElement>, view: RouteView) =>
    handleRouteAnchorClick(e, view, onNavigate);

  return (
    <footer className="bg-[#F0E6DC] border-t border-[#E1D4C6] text-[#57453B]">
      <div className="max-w-[1380px] mx-auto px-6 md:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Column 1: Logo & Info */}
          <div className="space-y-4">
            <a
              href="/"
              onClick={(e) => linkClick(e, { kind: 'home' })}
              className="inline-block hover:opacity-85 transition-opacity"
            >
              <BrandLogo />
            </a>
            <p className="text-sm text-[#6E594D] leading-relaxed">
              {settings.footerBio}
            </p>
            <div className="text-xs text-[#6E594D] space-y-1">
              <div>
                {t('Owner:', 'المالك:')}{' '}
                <span className="text-[#2C1F1A] font-semibold">{settings.ownerName}</span>
              </div>
              <div>
                {t('Partner:', 'الشريك:')}{' '}
                <span className="text-[#2C1F1A] font-semibold">{SECONDARY_CONTACT.name}</span>
              </div>
            </div>
            <div className="pt-1 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onOpenQuote}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#2C1F1A] hover:bg-[#A96F47] rounded-full transition-colors cursor-pointer"
              >
                {t('Request Quote', 'اطلب تسعيرة')}
              </button>
              <a
                href={viewToPath({ kind: 'admin' }, pages)}
                onClick={(e) => linkClick(e, { kind: 'admin' })}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#A96F47] hover:bg-[#8B5734] rounded-full transition-colors shadow-xs"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t('Admin Panel', 'لوحة الإدارة')}</span>
              </a>
            </div>
          </div>

          {/* Column 2: Services Sub-Pages */}
          <div className="space-y-4">
            <h3 className="text-sm font-display font-bold text-[#2C1F1A]">
              {t('Services', 'خدماتنا')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={viewToPath({ kind: 'services' }, pages)}
                  onClick={(e) => linkClick(e, { kind: 'services' })}
                  className="text-[#6E594D] hover:text-[#2C1F1A] transition-colors"
                >
                  {t('All Services', 'جميع الخدمات')}
                </a>
              </li>
              {servicePages.map((sp) => {
                const view: RouteView = { kind: 'page', slug: sp.slug };
                return (
                  <li key={sp.id}>
                    <a
                      href={viewToPath(view, pages)}
                      onClick={(e) => linkClick(e, view)}
                      className="text-[#6E594D] hover:text-[#2C1F1A] transition-colors"
                    >
                      {getLocalizedPageLabel(sp, lang)}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: Company & Custom Pages */}
          <div className="space-y-4">
            <h3 className="text-sm font-display font-bold text-[#2C1F1A]">
              {t('Company', 'الشركة')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={viewToPath({ kind: 'home' }, pages)}
                  onClick={(e) => linkClick(e, { kind: 'home' })}
                  className="text-[#6E594D] hover:text-[#2C1F1A] transition-colors"
                >
                  {t('Home', 'الرئيسية')}
                </a>
              </li>
              <li>
                <a
                  href={viewToPath({ kind: 'page', slug: 'about' }, pages)}
                  onClick={(e) => linkClick(e, { kind: 'page', slug: 'about' })}
                  className="text-[#6E594D] hover:text-[#2C1F1A] transition-colors"
                >
                  {t('About Us', 'من نحن')}
                </a>
              </li>
              <li>
                <a
                  href={viewToPath({ kind: 'materials' }, pages)}
                  onClick={(e) => linkClick(e, { kind: 'materials' })}
                  className="text-[#6E594D] hover:text-[#2C1F1A] transition-colors"
                >
                  {t('Materials Catalog', 'كتالوج المواد')}
                </a>
              </li>
              <li>
                <a
                  href={viewToPath({ kind: 'blog' }, pages)}
                  onClick={(e) => linkClick(e, { kind: 'blog' })}
                  className="text-[#6E594D] hover:text-[#2C1F1A] transition-colors"
                >
                  {t('Blog & Guides', 'المدونة والأدلة')}
                </a>
              </li>
              <li>
                <a
                  href={viewToPath({ kind: 'contact' }, pages)}
                  onClick={(e) => linkClick(e, { kind: 'contact' })}
                  className="text-[#6E594D] hover:text-[#2C1F1A] transition-colors"
                >
                  {t('Contact', 'تواصل معنا')}
                </a>
              </li>
              {customNavPages.map((cp) => {
                const view: RouteView = { kind: 'page', slug: cp.slug };
                return (
                  <li key={cp.id}>
                    <a
                      href={viewToPath(view, pages)}
                      onClick={(e) => linkClick(e, view)}
                      className="text-[#6E594D] hover:text-[#2C1F1A] transition-colors"
                    >
                      {getLocalizedPageLabel(cp, lang)}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 4: Contact & Location */}
          <div className="space-y-4">
            <h3 className="text-sm font-display font-bold text-[#2C1F1A]">
              {t('Contact', 'التواصل')}
            </h3>
            <div className="space-y-3 text-sm text-[#6E594D]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#8B5734] mt-0.5 shrink-0" />
                <span className="leading-relaxed">{liveAddress}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#8B5734] mt-0.5 shrink-0" />
                <div className="flex flex-col gap-1 tabular-nums font-medium">
                  <a
                    href={`tel:${livePhone.replace(/\s+/g, '')}`}
                    className="hover:text-[#2C1F1A] transition-colors"
                    dir="ltr"
                  >
                    {livePhone} ({settings.ownerName})
                  </a>
                  <a
                    href={`tel:${SECONDARY_CONTACT.phone.replace(/\s+/g, '')}`}
                    className="hover:text-[#2C1F1A] transition-colors"
                    dir="ltr"
                  >
                    {SECONDARY_CONTACT.phone} ({SECONDARY_CONTACT.name})
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#8B5734] shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-[#2C1F1A] transition-colors break-all"
                  dir="ltr"
                >
                  {settings.email}
                </a>
              </div>
              <div className="pt-1">
                <a
                  href={mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B5734] hover:text-[#2C1F1A] underline underline-offset-4"
                >
                  <span>{t('Visit Yard on Map', 'زيارة الساحة على الخريطة')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E1D4C6] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E594D]">
          <div>
            © {new Date().getFullYear()} {settings.businessName}. {SECONDARY_CONTACT.poBox}.
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://maps.google.com/help/terms_maps/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#2C1F1A] transition-colors"
            >
              {t('Google Maps Terms', 'شروط خرائط جوجل')}
            </a>
            <a
              href={viewToPath({ kind: 'admin' }, pages)}
              onClick={(e) => linkClick(e, { kind: 'admin' })}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-[#2C1F1A] bg-white border border-[#DFD1C4] hover:bg-[#2C1F1A] hover:text-white rounded-full transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t('Admin Dashboard', 'لوحة التحكم')}</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
