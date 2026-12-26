import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Layers,
  Scale,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { ARABIC_PAGES } from '../data/arabicContent';
import { ASSETS } from '../data/defaultData';
import { getLocalizedCatalogItem, getLocalizedPageLabel } from '../lib/autoTranslate';
import { useLanguage } from '../lib/i18n';
import { handleRouteAnchorClick, viewToPath } from '../lib/routes';
import type {
  CatalogCategory,
  CatalogItem,
  CmsPage,
  GoogleBusinessProfile,
  RouteView,
  SiteSettings,
} from '../types';
import { SafeImage } from './SafeImage';

interface ShowcaseSectionProps {
  settings: SiteSettings;
  items: CatalogItem[];
  pages?: CmsPage[];
  googleProfile: GoogleBusinessProfile | null;
  onRequestQuoteForMaterial: (material: string) => void;
  onNavigate?: (view: RouteView) => void;
  showBanner?: boolean;
}

const CATEGORIES: Array<'All' | CatalogCategory> = [
  'All',
  'Non-Ferrous',
  'Ferrous',
  'Industrial',
];

const CATEGORY_AR: Record<'All' | CatalogCategory, string> = {
  All: 'الكل',
  'Non-Ferrous': 'غير حديدي',
  Ferrous: 'حديدية',
  Industrial: 'صناعي',
};

const SPECIALIST_CARDS = [
  {
    name: 'Copper & Brass',
    nameAr: 'النحاس والبراس',
    role: 'Non-Ferrous Desk',
    roleAr: 'قسم غير الحديدي',
    img: ASSETS.copper,
    tilt: 'animate-tilt-left',
  },
  {
    name: 'Heavy Steel HMS',
    nameAr: 'الحديد الثقيل HMS',
    role: 'Industrial Yards',
    roleAr: 'الساحات الصناعية',
    img: ASSETS.steel,
    tilt: 'animate-tilt-right',
  },
  {
    name: 'Aluminum Alloys',
    nameAr: 'سبائك الألمنيوم',
    role: 'Extrusion & Sheets',
    roleAr: 'البروفيلات والألواح',
    img: ASSETS.aluminum,
    tilt: 'animate-tilt-left',
  },
  {
    name: 'Armored Cables',
    nameAr: 'الكابلات المسلحة',
    role: 'Electrical Stripping',
    roleAr: 'تدوير الكابلات',
    img: ASSETS.brassCables,
    tilt: 'animate-tilt-right',
  },
];

export function ShowcaseSection({
  settings,
  items,
  pages = [],
  googleProfile,
  onRequestQuoteForMaterial,
  onNavigate,
  showBanner = true,
}: ShowcaseSectionProps) {
  const { t, lang } = useLanguage();
  const [category, setCategory] = useState<'All' | CatalogCategory>('All');
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
  const [previewId, setPreviewId] = useState<string>('');

  const publishedItems = useMemo(
    () => items.filter((item) => item.published).sort((a, b) => a.order - b.order),
    [items],
  );

  const filteredItems = useMemo(() => {
    return publishedItems.filter((item) =>
      category === 'All' ? true : item.category === category,
    );
  }, [publishedItems, category]);

  const activePreview =
    filteredItems.find((i) => i.id === previewId) || filteredItems[0] || null;

  const serviceCards = useMemo(
    () =>
      pages
        .filter((p) => p.published && (p.category === 'service' || p.showInServicesMenu))
        .sort((a, b) => a.order - b.order)
        .slice(0, 4),
    [pages],
  );

  const gbpPhotos = googleProfile?.photos || [];
  const fallbackPool = [
    ASSETS.copper,
    ASSETS.steel,
    ASSETS.aluminum,
    ASSETS.brassCables,
    ASSETS.heroYard,
    ASSETS.splitOffice,
  ];

  const marqueeItems = publishedItems.length > 0 ? publishedItems : [];
  const rowOne = [...marqueeItems, ...marqueeItems];
  const rowTwo = [...marqueeItems.slice().reverse(), ...marqueeItems.slice().reverse()];

  const bentoTones = [
    'bg-[#F4ECE3] border-[#E8D9C8]',
    'bg-[#FBEFE6] border-[#F0D9C6]',
    'bg-[#ECE4DC] border-[#DFD2C5]',
    'bg-[#F7EFE8] border-[#E9DACA]',
  ];

  return (
    <div className="bg-[#FAF5F0]">
      {/* 1. Three-Column Icon Pillars (video frames 0:01–0:03) */}
      {showBanner && (
        <section className="max-w-[1200px] mx-auto px-6 md:px-10 py-20 text-center">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="flex flex-col items-center space-y-4 group">
              <div className="w-16 h-16 rounded-full bg-[#ECCEB8]/65 border border-[#DFBEA3] flex items-center justify-center text-[#8B5734] animate-float-gentle group-hover:scale-110 transition-transform">
                <Scale className="w-7 h-7" strokeWidth={1.6} />
              </div>
              <h3 className="text-lg font-display font-bold text-[#2C1F1A]">
                {t('Transparent digital weighing', 'وزن رقمي شفاف ودقيق')}
              </h3>
              <p className="text-sm text-[#6E594D] max-w-[260px] leading-relaxed">
                {t(
                  'Every scrap delivery is graded cleanly and weighed openly on calibrated scales.',
                  'يتم فرز كل شحنة خردة ووزنها بشفافية كاملة أمام البائع.',
                )}
              </p>
            </div>

            <div className="flex flex-col items-center space-y-4 group">
              <div
                className="w-16 h-16 rounded-full bg-[#2C1F1A] flex items-center justify-center text-[#FAF5F0] animate-float-gentle group-hover:scale-110 transition-transform"
                style={{ animationDelay: '0.8s' }}
              >
                <Layers className="w-7 h-7" strokeWidth={1.6} />
              </div>
              <h3 className="text-lg font-display font-bold text-[#2C1F1A]">
                {t('All ferrous & non-ferrous grades', 'جميع المعادن الحديدية وغير الحديدية')}
              </h3>
              <p className="text-sm text-[#6E594D] max-w-[260px] leading-relaxed">
                {t(
                  'Copper, aluminum, heavy steel, brass, bronze, stainless, and armored cables.',
                  'نحاس، ألمنيوم، حديد ثقيل، نحاس أصفر، ستانلس ستيل، وكابلات مسلحة.',
                )}
              </p>
            </div>

            <div className="flex flex-col items-center space-y-4 group">
              <div
                className="w-16 h-16 rounded-full bg-[#F3EAE1] border border-[#E6DBD0] flex items-center justify-center text-[#A96F47] animate-float-gentle group-hover:scale-110 transition-transform"
                style={{ animationDelay: '1.6s' }}
              >
                <Truck className="w-7 h-7" strokeWidth={1.6} />
              </div>
              <h3 className="text-lg font-display font-bold text-[#2C1F1A]">
                {t('Fast UAE fleet pickup', 'استلام سريع في جميع أنحاء الإمارات')}
              </h3>
              <p className="text-sm text-[#6E594D] max-w-[260px] leading-relaxed">
                {t(
                  'Scheduled site clearance and crane truck loading across Sharjah and nearby Emirates.',
                  'تصفية المواقع والمصانع مع شاحنات التحميل في الشارقة والإمارات المجاورة.',
                )}
              </p>
            </div>
          </div>

          <div className="mt-12">
            {onNavigate ? (
              <a
                href={viewToPath({ kind: 'services' }, pages)}
                onClick={(e) => handleRouteAnchorClick(e, { kind: 'services' }, onNavigate)}
                className="inline-block px-7 py-3 text-sm font-semibold text-white bg-[#A96F47] hover:bg-[#8B5734] rounded-full shadow-[0_8px_20px_rgba(169,111,71,0.25)] hover:-translate-y-0.5 transition-all"
              >
                {t('View All Services', 'عرض جميع الخدمات')}
              </a>
            ) : null}
          </div>
        </section>
      )}

      {/* 2. Continuous Moving 2-Row Marquee Strip (video frames 0:03–0:05) */}
      {showBanner && marqueeItems.length > 0 && (
        <section className="py-16 bg-white border-y border-[#EFE6DD] overflow-hidden marquee-wrapper">
          <div className="max-w-[1380px] mx-auto px-6 md:px-10 mb-10 text-center">
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-[#2C1F1A] tracking-tight max-w-xl mx-auto leading-tight">
              {t('Quality metal grades ready ', 'أفضل أنواع المعادن جاهزة ')}
              <span className="text-[#A96F47]">{t('to quote', 'للتسعير')}</span>
            </h2>
            <p className="text-xs text-[#8A7568] mt-2">
              {t('Hover to pause · Click any grade for specifications', 'مرر للإيقاف · اضغط لعرض التفاصيل')}
            </p>
          </div>

          <div className="space-y-4" dir="ltr">
            {/* Row 1: continuously drifts left */}
            <div className="overflow-hidden">
              <div className="animate-marquee-left gap-4 px-2">
                {rowOne.map((rawItem, idx) => {
                  const item = getLocalizedCatalogItem(rawItem, lang);
                  const img =
                    gbpPhotos[idx % Math.max(1, gbpPhotos.length)]?.url ||
                    item.image ||
                    fallbackPool[idx % fallbackPool.length];
                  return (
                    <button
                      key={`r1-${item.id}-${idx}`}
                      type="button"
                      onClick={() => setSelectedItem(rawItem)}
                      className="group relative w-[220px] sm:w-[250px] h-[175px] shrink-0 rounded-2xl overflow-hidden shadow-[0_10px_26px_rgba(44,31,26,0.12)] border border-[#E6DBD0] cursor-pointer text-left transition-transform duration-300 hover:-translate-y-1.5"
                    >
                      <SafeImage
                        src={img}
                        fallbackSrc={fallbackPool[idx % fallbackPool.length]}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 warm-scrim" />
                      <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/90 text-[#A96F47] flex items-center justify-center shadow-sm">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                      <div className="absolute inset-x-3.5 bottom-3 text-white">
                        <div className="text-sm font-display font-bold leading-tight truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-white/80 mt-0.5 truncate">
                          {item.gradeLabel} · {item.volumeLabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 2: continuously drifts right */}
            <div className="overflow-hidden">
              <div className="animate-marquee-right gap-4 px-2">
                {rowTwo.map((rawItem, idx) => {
                  const item = getLocalizedCatalogItem(rawItem, lang);
                  const img =
                    item.image ||
                    gbpPhotos[(idx + 2) % Math.max(1, gbpPhotos.length)]?.url ||
                    fallbackPool[(idx + 2) % fallbackPool.length];
                  return (
                    <button
                      key={`r2-${item.id}-${idx}`}
                      type="button"
                      onClick={() => setSelectedItem(rawItem)}
                      className="group relative w-[220px] sm:w-[250px] h-[175px] shrink-0 rounded-2xl overflow-hidden shadow-[0_10px_26px_rgba(44,31,26,0.12)] border border-[#E6DBD0] cursor-pointer text-left transition-transform duration-300 hover:-translate-y-1.5"
                    >
                      <SafeImage
                        src={img}
                        fallbackSrc={fallbackPool[(idx + 2) % fallbackPool.length]}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 warm-scrim" />
                      <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/90 text-[#2C1F1A] flex items-center justify-center shadow-sm">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                      <div className="absolute inset-x-3.5 bottom-3 text-white">
                        <div className="text-sm font-display font-bold leading-tight truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-white/80 mt-0.5 truncate">
                          {lang === 'ar' ? CATEGORY_AR[rawItem.category] : item.category} · {item.pickupLabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Split Spotlight Section with Animated Equalizer / Scale Bars (video frames 0:05–0:07) */}
      {showBanner && (
        <section className="max-w-[1280px] mx-auto px-6 md:px-10 py-20 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 relative">
              <div className="relative aspect-[4/5] rounded-[28px] overflow-hidden shadow-[0_24px_60px_rgba(44,31,26,0.16)] border-4 border-white bg-[#F3EAE1]">
                <SafeImage
                  src={gbpPhotos[0]?.url || ASSETS.splitOffice}
                  fallbackSrc={ASSETS.splitOffice}
                  alt="AL RABEH METAL SCRAP TR yard"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Floating Animated Rate Activity Pill */}
              <div className="absolute top-5 -left-2 sm:-left-5 bg-white/95 backdrop-blur border border-[#E6DBD0] rounded-2xl shadow-lg px-4 py-2.5 flex items-center gap-3 animate-float-gentle">
                <div className="flex items-end gap-1 h-5" aria-hidden="true">
                  {[0, 0.2, 0.4, 0.15, 0.35].map((delay, i) => (
                    <span
                      key={i}
                      className="w-1 bg-[#A96F47] rounded-full animate-eq-bar"
                      style={{
                        height: `${12 + (i % 3) * 4}px`,
                        animationDelay: `${delay}s`,
                      }}
                    />
                  ))}
                </div>
                <div className="text-[11px] leading-tight">
                  <div className="font-display font-bold text-[#2C1F1A]">
                    {t('Live Yard Rates', 'أسعار الساحة المباشرة')}
                  </div>
                  <div className="text-[#6E594D]">
                    {t('Updated daily', 'تحديث يومي')}
                  </div>
                </div>
              </div>

              {/* Floating Google Rating Badge */}
              <div
                className="absolute -bottom-5 right-4 sm:right-6 bg-white border border-[#E6DBD0] rounded-2xl shadow-xl px-5 py-3.5 flex items-center gap-3 animate-float-gentle"
                style={{ animationDelay: '1.1s' }}
              >
                <div className="w-10 h-10 rounded-full bg-[#ECCEB8]/70 text-[#8B5734] flex items-center justify-center shrink-0">
                  {googleProfile?.rating !== undefined ? (
                    <Star className="w-5 h-5 fill-[#A96F47] text-[#A96F47]" />
                  ) : (
                    <ShieldCheck className="w-5 h-5" />
                  )}
                </div>
                <div className="tabular-nums">
                  <div className="text-sm font-display font-bold text-[#2C1F1A]">
                    {googleProfile?.rating !== undefined
                      ? `${googleProfile.rating.toFixed(1)} Google Rating`
                      : 'Sharjah Industrial 10'}
                  </div>
                  <div className="text-xs text-[#6E594D]">
                    {googleProfile?.userRatingCount !== undefined
                      ? `${googleProfile.userRatingCount} verified reviews`
                      : `Owner: ${settings.ownerName}`}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <h2
                className="font-display font-extrabold text-[#2C1F1A] tracking-tight leading-[1.12]"
                style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.2rem)' }}
              >
                {t('Reliable trading for your industrial scrap', 'تجارة موثوقة لخردتك الصناعية')}
                <span className="text-[#A96F47]">.</span>
              </h2>
              <p className="text-base text-[#6E594D] leading-relaxed max-w-xl">
                {t(
                  `${settings.showcaseHeadline} We work directly with contractors, MEP engineers, and factories to keep sites clear with prompt documentation and fair daily payouts.`,
                  'نعمل مباشرة مع المقاولين والمصانع وورش الهندسة لإخلاء المواقع بسرعة ودفع فوري وأسعار عادلة يومياً.',
                )}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onRequestQuoteForMaterial('General Metal Scrap')}
                  className="px-7 py-3 text-sm font-semibold text-white bg-[#A96F47] hover:bg-[#8B5734] rounded-full transition-colors cursor-pointer"
                >
                  {t('Request Valuation', 'اطلب تقييماً')}
                </button>
                {onNavigate && (
                  <a
                    href={viewToPath({ kind: 'page', slug: 'about' }, pages)}
                    onClick={(e) => handleRouteAnchorClick(e, { kind: 'page', slug: 'about' }, onNavigate)}
                    className="px-6 py-3 text-sm font-semibold text-[#2C1F1A] bg-white border border-[#E6DBD0] hover:border-[#A96F47] rounded-full transition-colors"
                  >
                    {t('About Our Yard', 'عن ساحتنا')}
                  </a>
                )}
              </div>

              <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-[#E6DBD0]">
                <div>
                  <div className="text-sm font-display font-bold text-[#2C1F1A]">
                    {t('Accurate Grading', 'فرز دقيق')}
                  </div>
                  <div className="text-xs text-[#6E594D] mt-1">
                    {t('Alloy-by-alloy valuation on arrival.', 'تقييم كل سبيكة بدقة عند الوصول.')}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-display font-bold text-[#2C1F1A]">
                    {t('Prompt Settlement', 'دفع فوري')}
                  </div>
                  <div className="text-xs text-[#6E594D] mt-1">
                    {t('Immediate payout after weighing.', 'تحويل أو دفع نقدي مباشر بعد الوزن.')}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-display font-bold text-[#2C1F1A]">
                    {t('Full Clearance', 'تصفية شاملة')}
                  </div>
                  <div className="text-xs text-[#6E594D] mt-1">
                    {t('From small lots to entire plants.', 'من الكميات الصغيرة إلى المصانع الكاملة.')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. Floating Tilted 4-Card Row (matching video frames 0:08–0:09) */}
      {showBanner && (
        <section className="py-16 md:py-20 bg-white border-y border-[#EFE6DD] overflow-hidden relative">
          <div className="max-w-[1200px] mx-auto px-6 md:px-10 text-center">
            <h2 className="text-2xl md:text-4xl font-display font-extrabold text-[#2C1F1A] tracking-tight mb-14 max-w-lg mx-auto">
              {t('Dedicated desks for every metal category', 'أقسام متخصصة لكل نوع من المعادن')}
            </h2>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              {SPECIALIST_CARDS.map((card, idx) => (
                <div
                  key={card.name}
                  className={`${card.tilt} bg-[#FAF5F0] border border-[#E6DBD0] rounded-3xl p-5 shadow-[0_14px_34px_rgba(44,31,26,0.08)] flex flex-col items-center gap-3`}
                  style={{ animationDelay: `${idx * 0.4}s` }}
                >
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-md bg-[#F3EAE1]">
                    <SafeImage
                      src={gbpPhotos[idx]?.url || card.img}
                      fallbackSrc={card.img}
                      alt={card.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="font-display font-bold text-[#2C1F1A] text-sm">
                    {lang === 'ar' ? card.nameAr : card.name}
                  </div>
                  <div className="text-[11px] font-semibold text-[#8B5734] bg-[#ECCEB8]/45 px-3 py-1 rounded-full">
                    {lang === 'ar' ? card.roleAr : card.role}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Rounded 2x2 Warm Bento Services Grid (video frames 0:09–0:11) */}
      {showBanner && serviceCards.length > 0 && (
        <section className="max-w-[1200px] mx-auto px-6 md:px-10 py-16 md:py-20">
          <div className="text-center max-w-xl mx-auto mb-12 space-y-3">
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-[#2C1F1A] tracking-tight">
              {t('Dedicated Services', 'خدماتنا المتخصصة')}
            </h2>
            <p className="text-sm text-[#6E594D]">
              {t(
                'Open any service page to view accepted grades, loading methods, and quote options.',
                'افتح أي خدمة لمعرفة الأنواع المقبولة وطرق التحميل وطلب التسعيرة.',
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {serviceCards.map((sp, idx) => {
              const view: RouteView = { kind: 'page', slug: sp.slug };
              const tone = bentoTones[idx % bentoTones.length];
              const arFallback = ARABIC_PAGES[sp.slug];
              const displayLabel = getLocalizedPageLabel(sp, lang) || t('Service', 'خدمة');
              const displayTitle =
                lang === 'ar' ? sp.titleAr || arFallback?.title || sp.title : sp.title;
              const displaySubtitle =
                lang === 'ar'
                  ? sp.heroSubtitleAr || arFallback?.heroSubtitle || sp.heroSubtitle
                  : sp.heroSubtitle;
              return (
                <a
                  key={sp.id}
                  href={viewToPath(view, pages)}
                  onClick={(e) =>
                    onNavigate ? handleRouteAnchorClick(e, view, onNavigate) : e.preventDefault()
                  }
                  className={`group relative overflow-hidden rounded-3xl border p-8 md:p-9 flex flex-col justify-between gap-6 transition-transform duration-300 hover:-translate-y-1.5 ${tone}`}
                >
                  {/* Subtle decorative floating circle */}
                  <span
                    aria-hidden="true"
                    className="absolute -right-8 -top-8 w-36 h-36 rounded-full border-2 border-[#A96F47]/15 animate-float-gentle"
                    style={{ animationDelay: `${idx * 0.5}s` }}
                  />
                  <div className="space-y-2.5 relative z-10">
                    <div className="text-xs font-semibold text-[#8B5734]">
                      {displayLabel}
                    </div>
                    <h3 className="text-2xl font-display font-bold text-[#2C1F1A] leading-snug">
                      {displayTitle}
                    </h3>
                    <p className="text-sm text-[#6E594D] leading-relaxed line-clamp-2">
                      {displaySubtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 relative z-10">
                    <span className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-[#2C1F1A] bg-white rounded-full border border-[#E6DBD0] group-hover:bg-[#2C1F1A] group-hover:text-white transition-colors">
                      <span>{t('Open Service Page', 'عرض صفحة الخدمة')}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                    <div className="w-20 h-14 rounded-xl overflow-hidden border border-white shadow-sm shrink-0">
                      <SafeImage
                        src={sp.heroImage || fallbackPool[idx % fallbackPool.length]}
                        fallbackSrc={fallbackPool[idx % fallbackPool.length]}
                        alt={displayTitle}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Interactive Category Selector + Rotating Concentric Rings (video frame 0:12) */}
      <section className="relative overflow-hidden py-16 md:py-20">
        {/* Decorative slow-spinning concentric rings matching video frame 0:12 */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[780px] opacity-[0.22] animate-slow-spin"
        >
          <circle cx="300" cy="300" r="160" fill="none" stroke="#C29774" strokeWidth="1" strokeDasharray="8 10" />
          <circle cx="300" cy="300" r="220" fill="none" stroke="#A96F47" strokeWidth="1" strokeDasharray="14 14" />
          <circle cx="300" cy="300" r="280" fill="none" stroke="#DFBEA3" strokeWidth="1" strokeDasharray="6 12" />
        </svg>

        <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-[#2C1F1A] tracking-tight">
              {t('Browse your ', 'تصفح ')}
              <span className="text-[#A96F47]">{t('material category', 'فئات المعادن')}</span>
            </h2>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
            {CATEGORIES.map((tab) => {
              const active = category === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setCategory(tab);
                    setPreviewId('');
                  }}
                  className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2C1F1A] text-white shadow-md'
                      : 'bg-white border border-[#E6DBD0] text-[#57453B] hover:border-[#A96F47]'
                  }`}
                >
                  {lang === 'ar' ? CATEGORY_AR[tab] : tab}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Material Selector List */}
            <div className="lg:col-span-6 space-y-3">
              {filteredItems.map((rawItem) => {
                const item = getLocalizedCatalogItem(rawItem, lang);
                const active = activePreview?.id === rawItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPreviewId(rawItem.id)}
                    className={`w-full ${lang === 'ar' ? 'text-right' : 'text-left'} p-5 rounded-2xl border flex items-center justify-between gap-4 transition-all cursor-pointer ${
                      active
                        ? 'bg-white border-[#A96F47] shadow-[0_12px_28px_rgba(44,31,26,0.08)] translate-x-1'
                        : 'bg-white/75 border-[#E6DBD0] hover:bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-display font-bold text-[#2C1F1A] text-base truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#6E594D] mt-0.5 truncate">
                        {item.subtitle} · {item.gradeLabel} · {item.volumeLabel}
                      </div>
                    </div>
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        active
                          ? 'bg-[#A96F47] text-white'
                          : 'bg-[#F3EAE1] text-[#8B5734]'
                      }`}
                    >
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Large Preview Card */}
            <div className="lg:col-span-6">
              {activePreview && (() => {
                const localizedPreview = getLocalizedCatalogItem(activePreview, lang);
                return (
                  <div
                    key={activePreview.id}
                    className="animate-fade-up relative h-full min-h-[380px] rounded-[28px] overflow-hidden shadow-[0_22px_50px_rgba(44,31,26,0.14)] border-4 border-white bg-[#2C1F1A]"
                  >
                    <SafeImage
                      src={activePreview.image || ASSETS.copper}
                      fallbackSrc={ASSETS.copper}
                      alt={localizedPreview.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 warm-scrim" />
                    <div className="relative z-10 h-full p-8 flex flex-col justify-end text-white space-y-3">
                      <div className="text-xs text-[#ECCEB8] font-medium">
                        {lang === 'ar' ? CATEGORY_AR[activePreview.category] : activePreview.category} · {localizedPreview.pickupLabel}
                      </div>
                      <h3 className="text-3xl font-display font-extrabold tracking-tight">
                        {localizedPreview.title}
                      </h3>
                      <p className="text-sm text-white/85 max-w-md leading-relaxed line-clamp-3">
                        {localizedPreview.description}
                      </p>
                      <div className="pt-2 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => onRequestQuoteForMaterial(localizedPreview.title)}
                          className="px-6 py-2.5 text-xs font-semibold text-[#2C1F1A] bg-white hover:bg-[#FAF5F0] rounded-full cursor-pointer transition-colors"
                        >
                          {t(`Quote ${localizedPreview.title}`, `اطلب تسعيرة ${localizedPreview.title}`)}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedItem(activePreview)}
                          className="px-5 py-2.5 text-xs font-semibold text-white border border-white/60 hover:bg-white/15 rounded-full cursor-pointer transition-colors"
                        >
                          {t('View Specs', 'عرض المواصفات')}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </section>

      {/* Detail Modal */}
      {selectedItem && (() => {
        const modalItem = getLocalizedCatalogItem(selectedItem, lang);
        return (
          <div
            className="fixed inset-0 z-50 bg-[#2C1F1A]/65 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedItem(null)}
          >
            <div
              className="animate-fade-up bg-white border border-[#E6DBD0] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-60">
                <SafeImage
                  src={selectedItem.image || ASSETS.copper}
                  fallbackSrc={ASSETS.copper}
                  alt={modalItem.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 warm-scrim" />
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close material details"
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 text-[#2C1F1A] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-5 left-6 right-6 text-white">
                  <div className="text-xs text-[#ECCEB8]">
                    {lang === 'ar' ? CATEGORY_AR[selectedItem.category] : selectedItem.category} · {selectedItem.materialType}
                  </div>
                  <h3 className="text-2xl font-display font-bold mt-1">
                    {modalItem.title}
                  </h3>
                </div>
              </div>
              <div className="p-6 md:p-8 space-y-5 text-[#2C1F1A]">
                <div className="grid grid-cols-3 gap-4 border-b border-[#EFE6DD] pb-4 text-sm tabular-nums">
                  <div>
                    <div className="text-xs text-[#6E594D]">{t('Grade', 'الدرجة')}</div>
                    <div className="font-bold mt-0.5">{modalItem.gradeLabel}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[#6E594D]">{t('Volume', 'الكمية')}</div>
                    <div className="font-bold mt-0.5">{modalItem.volumeLabel}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[#6E594D]">{t('Dispatch', 'الاستلام')}</div>
                    <div className="font-bold mt-0.5">{modalItem.pickupLabel}</div>
                  </div>
                </div>
                <p className="text-sm text-[#6E594D] leading-relaxed">
                  {modalItem.description}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const m = modalItem.title;
                      setSelectedItem(null);
                      onRequestQuoteForMaterial(m);
                    }}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-[#A96F47] hover:bg-[#8B5734] rounded-full cursor-pointer"
                  >
                    {t('Request Quote', 'اطلب تسعيرة')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="px-5 py-2.5 text-sm text-[#6E594D] hover:text-[#2C1F1A] cursor-pointer"
                  >
                    {t('Close', 'إغلاق')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
