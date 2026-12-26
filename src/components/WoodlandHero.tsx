import { useEffect, useState } from 'react';
import { ArrowRight, MapPin, Phone, Scale, Truck, Users } from 'lucide-react';
import { REAL_PHOTOS, SECONDARY_CONTACT } from '../data/defaultData';
import { useLanguage } from '../lib/i18n';
import { handleRouteAnchorClick, viewToPath } from '../lib/routes';
import type { CmsPage, GoogleBusinessProfile, RouteView, SiteSettings } from '../types';
import { SafeImage } from './SafeImage';
import { InlineQuoteForm } from './InlineQuoteForm';

interface WoodlandHeroProps {
  settings: SiteSettings;
  pages: CmsPage[];
  googleProfile: GoogleBusinessProfile | null;
  onNavigate: (view: RouteView) => void;
  onOpenQuote?: () => void;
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

export function WoodlandHero({
  settings,
  pages,
  googleProfile,
  onNavigate,
  onOpenQuote,
  onSubmitInquiry,
}: WoodlandHeroProps) {
  const { t } = useLanguage();
  const [tonsCount, setTonsCount] = useState(11840);

  useEffect(() => {
    const target = 12480;
    const timer = window.setInterval(() => {
      setTonsCount((prev) => {
        if (prev >= target) {
          window.clearInterval(timer);
          return target;
        }
        return prev + Math.ceil((target - prev) / 14);
      });
    }, 60);
    return () => window.clearInterval(timer);
  }, []);

  const collage = [
    REAL_PHOTOS.signboard,
    REAL_PHOTOS.copperWires,
    REAL_PHOTOS.steelDucts,
    REAL_PHOTOS.pickupTruck,
    REAL_PHOTOS.appliancesRow,
    REAL_PHOTOS.entrance,
  ];

  const livePhone =
    settings.phone ||
    googleProfile?.internationalPhoneNumber ||
    googleProfile?.nationalPhoneNumber ||
    '+971 504374360';

  return (
    <section className="relative pt-24 md:pt-28 pb-12 overflow-hidden border-b border-[#EFE6DD] bg-[#FAF5F0]">
      {/* Real Blurred Yard Photo Background behind the Hero section */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <img
          src={REAL_PHOTOS.yardWide}
          alt=""
          className="w-full h-full object-cover scale-105 blur-[7px] opacity-30"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(250,245,240,0.92) 0%, rgba(250,245,240,0.80) 48%, rgba(236,206,184,0.68) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto px-6 md:px-10">
        {/* Split Hero matching video frames 0:00–0:01 with continuous drifting real collage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center min-h-[500px] lg:min-h-[560px]">
          {/* Left Typography Zone */}
          <div className="lg:col-span-6 space-y-5 relative z-10 animate-fade-up">
            <p className="text-sm font-semibold text-[#8B5734] tracking-wide">
              {SECONDARY_CONTACT.arabicName}
            </p>
            <h1
              className="font-display font-extrabold tracking-tight text-[#2C1F1A] leading-[1.06]"
              style={{ fontSize: 'clamp(2.4rem, 4.8vw, 4.1rem)', textWrap: 'balance' }}
            >
              {t('Welcome to ', 'مرحباً بكم في ')}
              <span className="text-[#A96F47]">{t('AL RABEH', 'الرابح')}</span>
            </h1>

            <p className="text-base md:text-lg text-[#57453B] max-w-lg leading-relaxed">
              {t(
                settings.heroSubline ||
                  'Licensed metal scrap trading in Industrial Area 10, Sharjah. Transparent digital weighing, top daily rates, and fast fleet pickup.',
                'تجارة الخردة المعدنية المرخصة في المنطقة الصناعية 10، الشارقة. وزن رقمي شفاف، أفضل الأسعار اليومية، واستلام سريع بالشاحنات.',
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href={viewToPath({ kind: 'services' }, pages)}
                onClick={(e) => handleRouteAnchorClick(e, { kind: 'services' }, onNavigate)}
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-white bg-[#A96F47] hover:bg-[#8B5734] rounded-full shadow-[0_10px_24px_rgba(169,111,71,0.3)] hover:-translate-y-0.5 transition-all"
              >
                <span>{t('Explore Services', 'استكشف الخدمات')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </a>

              <a
                href={`tel:${livePhone.replace(/\s+/g, '')}`}
                dir="ltr"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#2C1F1A] bg-white/95 border border-[#E6DBD0] hover:border-[#A96F47] hover:-translate-y-0.5 rounded-full transition-all shadow-xs tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#A96F47]" />
                <span>{livePhone}</span>
              </a>
            </div>
          </div>

          {/* Right Angled Rounded Real Photo Collage with smooth vertical drift */}
          <div
            dir="ltr"
            className="lg:col-span-6 relative h-[360px] sm:h-[440px] lg:h-[520px] flex items-center justify-center overflow-hidden rounded-[32px]"
          >
            <div className="grid grid-cols-3 gap-3.5 md:gap-4 transform -rotate-12 scale-110 w-[116%]">
              <div className="space-y-3.5 md:space-y-4 mt-8 animate-hero-up">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-[0_16px_36px_rgba(44,31,26,0.16)] border-2 border-white bg-[#F3EAE1]">
                  <SafeImage
                    src={collage[1]}
                    fallbackSrc={REAL_PHOTOS.yardWide}
                    alt="Copper & electrical wire sorting at Al Rabeh"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden shadow-[0_16px_36px_rgba(44,31,26,0.14)] border-2 border-white bg-[#F3EAE1]">
                  <SafeImage
                    src={collage[4]}
                    fallbackSrc={REAL_PHOTOS.appliancesLot}
                    alt="Appliances and white goods scrap"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="space-y-3.5 md:space-y-4 -mt-4 animate-hero-down">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-[0_20px_42px_rgba(44,31,26,0.2)] border-2 border-white bg-[#F3EAE1]">
                  <SafeImage
                    src={collage[0]}
                    fallbackSrc={REAL_PHOTOS.yardWide}
                    alt="AL RABEH METAL SCRAP TR. Signboard"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-[0_16px_36px_rgba(44,31,26,0.16)] border-2 border-white bg-[#F3EAE1]">
                  <SafeImage
                    src={collage[2]}
                    fallbackSrc={REAL_PHOTOS.steelDucts}
                    alt="Cable trays and aluminum ducts"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="space-y-3.5 md:space-y-4 mt-12 animate-hero-up">
                <div className="aspect-square rounded-2xl overflow-hidden shadow-[0_16px_36px_rgba(44,31,26,0.16)] border-2 border-white bg-[#F3EAE1]">
                  <SafeImage
                    src={collage[3]}
                    fallbackSrc={REAL_PHOTOS.pickupTruck}
                    alt="Al Rabeh pickup truck Sharjah"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-[0_16px_36px_rgba(44,31,26,0.14)] border-2 border-white bg-[#F3EAE1]">
                  <SafeImage
                    src={collage[5]}
                    fallbackSrc={REAL_PHOTOS.warehouse}
                    alt="Al Rabeh yard main entrance Sharjah"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Always-visible front-page Quote & Photo Upload Form */}
        {onSubmitInquiry && <InlineQuoteForm onSubmitInquiry={onSubmitInquiry} />}

        {/* Bottom 3-Column Strip matching video frame 0:01 with live counter & real phone */}
        <div className="mt-6 bg-white/95 backdrop-blur border border-[#E6DBD0] rounded-2xl shadow-[0_10px_30px_rgba(44,31,26,0.06)] p-5 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-[#EFE6DD]">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#F3EAE1] text-[#8B5734] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-[#6E594D]">
                {t('Tons Recycled Annually', 'أطنان يتم تدويرها سنوياً')}
              </div>
              <div className="text-lg font-display font-extrabold text-[#2C1F1A] tabular-nums leading-tight">
                {tonsCount.toLocaleString()}+ {t('Tons', 'طن')}
              </div>
            </div>
          </div>

          <a
            href={viewToPath({ kind: 'services' }, pages)}
            onClick={(e) => handleRouteAnchorClick(e, { kind: 'services' }, onNavigate)}
            className="pt-4 md:pt-0 md:ps-6 flex items-center gap-4 group"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#ECCEB8]/55 text-[#2C1F1A] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-display font-bold text-[#2C1F1A] group-hover:text-[#A96F47] transition-colors">
                {t('Same-Day Fleet Pickup', 'استلام سريع في نفس اليوم')}
              </div>
              <div className="text-xs text-[#6E594D] truncate">
                {t('Industrial Area 10', 'المنطقة الصناعية 10')} · {settings.plusCode}
              </div>
            </div>
          </a>

          <div className="pt-4 md:pt-0 md:pl-6 flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#2C1F1A] text-[#FAF5F0] flex items-center justify-center shrink-0">
              {livePhone ? <Phone className="w-5 h-5" /> : <Scale className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <a
                href={`tel:${livePhone.replace(/\s+/g, '')}`}
                className="text-sm font-display font-bold text-[#2C1F1A] hover:text-[#A96F47] truncate tabular-nums block"
              >
                {livePhone || (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#ECCEB8]" />
                    <span>{settings.plusCode} · Sharjah</span>
                  </span>
                )}
              </a>
              <div className="text-xs text-[#6E594D] truncate tabular-nums">
                {SECONDARY_CONTACT.phone} · {settings.ownerName}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
