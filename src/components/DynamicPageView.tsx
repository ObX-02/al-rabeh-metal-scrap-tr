import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { ASSETS } from '../data/defaultData';
import { getLocalizedPageLabel, useLocalizedPage } from '../lib/autoTranslate';
import { useLanguage } from '../lib/i18n';
import { handleRouteAnchorClick, viewToPath } from '../lib/routes';
import type { CmsPage, GoogleBusinessProfile, RouteView } from '../types';
import { InlineQuoteForm } from './InlineQuoteForm';
import { SafeImage } from './SafeImage';

interface DynamicPageViewProps {
  page: CmsPage;
  allPages: CmsPage[];
  googleProfile: GoogleBusinessProfile | null;
  onNavigate: (view: RouteView) => void;
  onOpenQuote: (subject?: string) => void;
  onSubmitInquiry?: (data: {
    name: string;
    email: string;
    phone: string;
    material: string;
    quantity: string;
    message: string;
    images?: string[];
  }) => Promise<void>;
}

export function DynamicPageView({
  page: rawPage,
  allPages,
  googleProfile,
  onNavigate,
  onOpenQuote,
  onSubmitInquiry,
}: DynamicPageViewProps) {
  const { lang, t } = useLanguage();
  const page = useLocalizedPage(rawPage, lang);

  const serviceSiblings = allPages
    .filter((p) => p.published && (p.category === 'service' || p.showInServicesMenu))
    .sort((a, b) => a.order - b.order);

  const paragraphs = (page.bodyContent || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const heroImage =
    rawPage.heroImage || googleProfile?.photos?.[0]?.url || ASSETS.heroYard;

  const isService = rawPage.category === 'service' || rawPage.showInServicesMenu;

  return (
    <div className="min-h-screen bg-[#FAF5F0] pt-20 md:pt-24">
      {/* Warm Editorial Rounded Hero Banner */}
      <section className="max-w-[1380px] mx-auto px-6 md:px-10 pt-6">
        <div className="relative h-[380px] md:h-[440px] rounded-[32px] overflow-hidden bg-[#2C1F1A] shadow-[0_22px_50px_rgba(44,31,26,0.14)] border-4 border-white flex items-end">
          <SafeImage
            src={heroImage}
            fallbackSrc={ASSETS.heroYard}
            alt={page.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 warm-scrim" />

          <div className="relative z-10 w-full p-8 md:p-12 text-white">
            <a
              href={viewToPath(isService ? { kind: 'services' } : { kind: 'home' }, allPages)}
              onClick={(e) =>
                handleRouteAnchorClick(
                  e,
                  isService ? { kind: 'services' } : { kind: 'home' },
                  onNavigate,
                )
              }
              className="inline-flex items-center gap-2 text-xs text-white/85 hover:text-white mb-5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>
                {isService
                  ? t('Back to All Services', 'العودة إلى جميع الخدمات')
                  : t('Back to Home', 'العودة إلى الرئيسية')}
              </span>
            </a>

            <p className="text-xs text-[#ECCEB8] font-medium">
              {rawPage.category === 'service'
                ? t('Services', 'خدماتنا')
                : rawPage.category === 'core'
                  ? t('Company', 'الشركة')
                  : t('Page', 'صفحة')}
              {' · '}
              {page.title}
            </p>
            <h1
              className="mt-2 font-display font-extrabold tracking-tight max-w-3xl leading-[1.12]"
              style={{
                fontSize: 'clamp(1.9rem, 3.6vw, 3.1rem)',
                textWrap: 'balance',
              }}
            >
              {page.heroHeadline}
            </h1>
            {page.heroSubtitle && (
              <p className="mt-3 text-sm md:text-base text-white/85 max-w-2xl leading-relaxed">
                {page.heroSubtitle}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <section className="max-w-[1380px] mx-auto px-6 md:px-10 py-14 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className={isService ? 'lg:col-span-8 space-y-8' : 'lg:col-span-9 space-y-8'}>
            <div className="bg-white border border-[#E6DBD0] rounded-3xl p-7 md:p-10 space-y-5 text-[#57453B] text-base leading-[1.8]">
              {paragraphs.length > 0 ? (
                paragraphs.map((para, idx) => <p key={idx}>{para}</p>)
              ) : (
                <p className="text-[#6E594D]">
                  {t(
                    'Content for this page can be edited in the Admin Dashboard.',
                    'يمكن تعديل محتوى هذه الصفحة من لوحة التحكم.',
                  )}
                </p>
              )}
            </div>

            {page.highlights && page.highlights.length > 0 && (
              <div className="bg-[#F3EAE1] border border-[#E6DBD0] rounded-3xl p-7 md:p-8">
                <h2 className="text-lg font-display font-bold text-[#2C1F1A] mb-5">
                  {t('Key Highlights', 'أبرز المميزات')}
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#2C1F1A]">
                  {page.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <Check className="w-4 h-4 text-[#A96F47] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!onSubmitInquiry && (
              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onOpenQuote(rawPage.title)}
                  className="px-7 py-3 text-sm font-semibold bg-[#A96F47] hover:bg-[#8B5734] text-white rounded-full transition-colors cursor-pointer"
                >
                  {t(
                    `Request Quote for ${page.navLabel || page.title}`,
                    `اطلب تسعيرة لـ ${page.navLabel || page.title}`,
                  )}
                </button>
                <a
                  href={viewToPath({ kind: 'contact' }, allPages)}
                  onClick={(e) => handleRouteAnchorClick(e, { kind: 'contact' }, onNavigate)}
                  className="px-6 py-3 text-sm font-semibold text-[#2C1F1A] bg-white border border-[#E6DBD0] hover:border-[#A96F47] rounded-full transition-colors"
                >
                  {t('Contact Yard', 'تواصل مع الساحة')}
                </a>
              </div>
            )}
          </div>

          {isService && (
            <aside className="lg:col-span-4 bg-white border border-[#E6DBD0] rounded-3xl p-6 space-y-2 shadow-[0_10px_28px_rgba(44,31,26,0.05)]">
              <h2 className="text-sm font-display font-bold text-[#2C1F1A] pb-3 border-b border-[#EFE6DD]">
                {t('All Service Sub-Pages', 'جميع صفحات الخدمات')}
              </h2>
              <div className="divide-y divide-[#EFE6DD]">
                {serviceSiblings.map((sibling) => {
                  const active = sibling.slug === rawPage.slug;
                  const view: RouteView = { kind: 'page', slug: sibling.slug };
                  return (
                    <a
                      key={sibling.id}
                      href={viewToPath(view, allPages)}
                      onClick={(e) => handleRouteAnchorClick(e, view, onNavigate)}
                      className={`w-full py-3.5 flex items-center justify-between gap-3 text-start text-sm transition-colors ${
                        active
                          ? 'text-[#8B5734] font-bold'
                          : 'text-[#57453B] hover:text-[#2C1F1A]'
                      }`}
                    >
                      <span>{getLocalizedPageLabel(sibling, lang)}</span>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 rtl:rotate-180 ${
                          active ? 'text-[#A96F47]' : 'text-[#C8B8A9]'
                        }`}
                      />
                    </a>
                  );
                })}
              </div>
            </aside>
          )}
        </div>

        {/* Direct visible Quote & Photo Upload Form on every service/custom page */}
        {onSubmitInquiry && <InlineQuoteForm onSubmitInquiry={onSubmitInquiry} />}
      </section>
    </div>
  );
}
