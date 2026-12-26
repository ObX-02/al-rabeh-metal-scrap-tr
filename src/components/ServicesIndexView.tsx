import { ArrowRight } from 'lucide-react';
import { ARABIC_PAGES } from '../data/arabicContent';
import { ASSETS } from '../data/defaultData';
import { getLocalizedPageLabel } from '../lib/autoTranslate';
import { useLanguage } from '../lib/i18n';
import { handleRouteAnchorClick, viewToPath } from '../lib/routes';
import type { CmsPage, GoogleBusinessProfile, RouteView } from '../types';
import { SafeImage } from './SafeImage';

interface ServicesIndexViewProps {
  pages: CmsPage[];
  googleProfile: GoogleBusinessProfile | null;
  onNavigate: (view: RouteView) => void;
}

export function ServicesIndexView({
  pages,
  googleProfile,
  onNavigate,
}: ServicesIndexViewProps) {
  const { lang, t } = useLanguage();
  const services = pages
    .filter((p) => p.published && (p.category === 'service' || p.showInServicesMenu))
    .sort((a, b) => a.order - b.order);

  const fallbackPool = [
    ASSETS.steel,
    ASSETS.copper,
    ASSETS.aluminum,
    ASSETS.brassCables,
    ASSETS.heroYard,
    ASSETS.splitOffice,
  ];
  const gbpPhotos = googleProfile?.photos || [];

  return (
    <div className="min-h-screen bg-[#FAF5F0] pt-24 md:pt-28 pb-20">
      <section className="max-w-[1380px] mx-auto px-6 md:px-10 mb-12 text-center space-y-3 animate-fade-up">
        <p className="text-xs font-semibold text-[#8B5734]">{t('All Services', 'جميع الخدمات')}</p>
        <h1 className="text-3xl md:text-5xl font-display font-extrabold text-[#2C1F1A] tracking-tight">
          {t('Metal Trading & ', 'تجارة المعادن و')}
          <span className="text-[#A96F47]">{t('Clearance Services', 'خدمات التصفية')}</span>
        </h1>
        <p className="text-sm md:text-base text-[#6E594D] max-w-2xl mx-auto">
          {t(
            'Select any service below to open its dedicated page with grades, pickup info, and instant quote requests.',
            'اختر أي خدمة أدناه لفتح صفحتها الخاصة ومعلومات الاستلام وطلب التسعيرة.',
          )}
        </p>
      </section>

      <section className="max-w-[1380px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, idx) => {
            const view: RouteView = { kind: 'page', slug: service.slug };
            const ar = ARABIC_PAGES[service.slug];
            const cardTitle =
              lang === 'ar' ? service.titleAr || ar?.title || service.title : service.title;
            const cardSub =
              lang === 'ar'
                ? service.heroSubtitleAr || ar?.heroSubtitle || service.heroSubtitle
                : service.heroSubtitle;

            return (
              <a
                key={service.id}
                href={viewToPath(view, pages)}
                onClick={(e) => handleRouteAnchorClick(e, view, onNavigate)}
                className="group bg-white border border-[#E6DBD0] rounded-3xl overflow-hidden shadow-[0_10px_28px_rgba(44,31,26,0.06)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#F3EAE1]">
                  <SafeImage
                    src={
                      service.heroImage ||
                      gbpPhotos[idx]?.url ||
                      fallbackPool[idx % fallbackPool.length]
                    }
                    fallbackSrc={fallbackPool[idx % fallbackPool.length]}
                    alt={cardTitle}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-[#8B5734]">
                      {getLocalizedPageLabel(service, lang)}
                    </div>
                    <h2 className="mt-1.5 text-xl font-display font-bold text-[#2C1F1A] leading-snug">
                      {cardTitle}
                    </h2>
                    <p className="mt-2 text-sm text-[#6E594D] leading-relaxed line-clamp-2">
                      {cardSub}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2C1F1A] group-hover:text-[#A96F47] transition-colors">
                    <span>{t('Open Service Page', 'فتح صفحة الخدمة')}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
