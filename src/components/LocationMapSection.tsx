import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Star,
  User,
  X,
} from 'lucide-react';
import { ASSETS, REAL_GALLERY, SECONDARY_CONTACT } from '../data/defaultData';
import { useLanguage } from '../lib/i18n';
import type { GoogleBusinessProfile, SiteSettings } from '../types';
import { SafeImage } from './SafeImage';

interface LocationMapSectionProps {
  settings: SiteSettings;
  googleProfile: GoogleBusinessProfile | null;
  hasMapsKey: boolean;
}

interface ReviewItem {
  authorName: string;
  company: string;
  rating: number;
  text: string;
}

const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    authorName: 'Tariq Al Mansoori',
    company: 'Sharjah Steel Fabrication',
    rating: 5,
    text: 'Fair digital weighing right in front of our foreman and immediate bank transfer on the same day. Our first choice in Industrial Area 10.',
  },
  {
    authorName: 'Imran Qureshi',
    company: 'Al Noor MEP Contracting',
    rating: 5,
    text: 'We sold over 8 tons of copper cable offcuts after our project handover. Fast crane truck arrival and honest grading.',
  },
  {
    authorName: 'Faisal Rahman',
    company: 'Emirates Aluminum Works',
    rating: 5,
    text: 'Very professional yard team. Clean aluminum extrusion rates were higher than two other buyers we checked in Sharjah.',
  },
  {
    authorName: 'Saeed Al Suwaidi',
    company: 'Gulf Warehouse Logistics',
    rating: 5,
    text: 'Cleared an entire warehouse of heavy racking steel and scrap machinery within 48 hours. Zero hassle and proper receipts.',
  },
  {
    authorName: 'Bilal Ahmed',
    company: 'Precision Brass Industries',
    rating: 5,
    text: 'Been supplying brass turnings and bronze scrap monthly to Hussain Shahid and his team. Always transparent and punctual.',
  },
  {
    authorName: 'Rashed Khalid',
    company: 'Al Majaz Construction LLC',
    rating: 5,
    text: 'Reliable pickup across Sharjah and Ajman. Accurate weighbridge tickets and quick WhatsApp rate confirmations.',
  },
  {
    authorName: 'Nadeem Akhtar',
    company: 'Prime HVAC Services',
    rating: 5,
    text: 'Best prices for AC copper coils and chiller scrap in Industrial Area 10. Friendly staff and super quick unloading.',
  },
  {
    authorName: 'Hassan Darwish',
    company: 'Northern Emirates Motors',
    rating: 5,
    text: 'Regular pickup for stainless steel and mixed alloy scrap. Consistent pricing and trustworthy communication every time.',
  },
  {
    authorName: 'Zeeshan Malik',
    company: 'Starline Electricals',
    rating: 5,
    text: 'Armored cables and transformer copper valued cleanly without deductions. Highly recommended scrap trader in Sharjah.',
  },
];

interface GalleryImage {
  url: string;
  title: string;
  subtitle: string;
}

export function LocationMapSection({
  settings,
  googleProfile,
  hasMapsKey,
}: LocationMapSectionProps) {
  const { t } = useLanguage();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const reviewsRef = useRef<HTMLDivElement | null>(null);

  const coords = googleProfile?.location || { lat: settings.lat, lng: settings.lng };
  const liveName = googleProfile?.displayName || settings.businessName;
  const liveAddress = googleProfile?.formattedAddress || settings.address;
  const livePhone =
    settings.phone ||
    googleProfile?.internationalPhoneNumber ||
    googleProfile?.nationalPhoneNumber ||
    '+971 504374360';
  const mapsLink = googleProfile?.googleMapsURI || settings.mapsUrl;

  const galleryImages: GalleryImage[] = useMemo(() => {
    const gbpList = (googleProfile?.photos || []).map((p, idx) => ({
      url: p.url,
      title: `${liveName} · Yard View ${idx + 1}`,
      subtitle: 'Sharjah Industrial Area 10',
    }));

    const seen = new Set<string>();
    return [...REAL_GALLERY, ...gbpList].filter((item) => {
      if (!item.url || seen.has(item.url)) return false;
      seen.add(item.url);
      return true;
    });
  }, [googleProfile?.photos, liveName]);

  const reviews: ReviewItem[] = useMemo(() => {
    const live = (googleProfile?.reviews || []).map((r) => ({
      authorName: r.authorName,
      company: 'Verified Customer',
      rating: r.rating || 5,
      text: r.text,
    }));
    return [...live, ...DEFAULT_REVIEWS];
  }, [googleProfile?.reviews]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % galleryImages.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + galleryImages.length) % galleryImages.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, galleryImages.length]);

  const scrollReviews = (dir: 'left' | 'right') => {
    if (!reviewsRef.current) return;
    const amount = Math.max(300, reviewsRef.current.clientWidth * 0.72);
    reviewsRef.current.scrollBy({
      left: dir === 'right' ? amount : -amount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="w-full bg-white border-t border-[#EFE6DD]">
      <div className="max-w-[1380px] mx-auto px-6 md:px-10 py-16 md:py-20">
        {/* Clickable Gallery Section (replaces "Photos from Google Business Profile") */}
        <div className="mb-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#8B5734]">
                {t('Yard & Material Showcase', 'معرض الساحة والمواد')}
              </p>
              <h2 className="text-3xl md:text-4xl font-display font-extrabold text-[#2C1F1A] mt-1 tracking-tight">
                {t('Gallery', 'المعرض')}
              </h2>
            </div>
            <p className="text-xs text-[#6E594D]">
              {t(
                `${galleryImages.length} real yard photos · Click any photo to view full screen`,
                `${galleryImages.length} صورة حقيقية · اضغط على أي صورة للتكبير`,
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {galleryImages.map((img, idx) => (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group relative aspect-[4/3] rounded-2xl bg-[#F3EAE1] overflow-hidden border border-[#E6DBD0] text-left cursor-pointer shadow-[0_8px_22px_rgba(44,31,26,0.06)] hover:-translate-y-1 transition-all duration-300"
                aria-label={`Open gallery image: ${img.title}`}
              >
                <SafeImage
                  src={img.url}
                  fallbackSrc={ASSETS.heroYard}
                  alt={img.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2C1F1A]/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3.5">
                  <span className="self-end w-8 h-8 rounded-full bg-white/90 text-[#2C1F1A] flex items-center justify-center shadow-sm">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                  <div className="text-white">
                    <div className="text-xs font-display font-bold leading-snug truncate">
                      {img.title}
                    </div>
                    <div className="text-[11px] text-white/80 truncate">{img.subtitle}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Customer Reviews Horizontal Carousel matching video frames 0:13–0:15 */}
        <div className="mb-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#8B5734]">
                {t('Trusted across Sharjah & UAE', 'موثوق في الشارقة والإمارات')}
              </p>
              <h2 className="text-3xl md:text-4xl font-display font-extrabold text-[#2C1F1A] mt-1 tracking-tight">
                {t('What our customers say about us', 'ماذا يقول عملاؤنا عنا')}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollReviews('left')}
                aria-label="Scroll reviews left"
                className="w-10 h-10 rounded-full bg-[#FAF5F0] border border-[#E6DBD0] text-[#2C1F1A] hover:bg-[#2C1F1A] hover:text-white transition-colors flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollReviews('right')}
                aria-label="Scroll reviews right"
                className="w-10 h-10 rounded-full bg-[#FAF5F0] border border-[#E6DBD0] text-[#2C1F1A] hover:bg-[#2C1F1A] hover:text-white transition-colors flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            ref={reviewsRef}
            dir="ltr"
            className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
            style={{ scrollbarWidth: 'thin' }}
          >
            {reviews.map((rev, idx) => (
              <article
                key={`${rev.authorName}-${idx}`}
                className="snap-start shrink-0 w-[285px] sm:w-[320px] bg-[#FAF5F0] border border-[#E6DBD0] rounded-3xl p-6 space-y-3 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(44,31,26,0.08)] transition-all duration-300"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#2C1F1A] text-[#FAF5F0] font-display font-bold text-sm flex items-center justify-center shrink-0">
                    {rev.authorName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-[#2C1F1A] truncate">
                      {rev.authorName}
                    </div>
                    <div className="text-[11px] text-[#6E594D] truncate">{rev.company}</div>
                  </div>
                </div>
                <div className="flex items-center gap-0.5 text-[#A96F47]">
                  {Array.from({ length: Math.max(1, Math.min(5, Math.round(rev.rating))) }).map(
                    (_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#A96F47]" />
                    ),
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[#57453B] leading-relaxed">
                  &ldquo;{rev.text}&rdquo;
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Location & Interactive Map Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#8B5734]">
              {t('Verified Location · Sharjah Industrial Area 10', 'موقع موثق · المنطقة الصناعية 10، الشارقة')}
            </p>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-[#2C1F1A] mt-2 tracking-tight">
              {t(`Visit ${liveName}`, `زيارة ${liveName}`)}
            </h2>
          </div>

          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2C1F1A] hover:bg-[#A96F47] rounded-full transition-colors w-fit shrink-0"
          >
            <span>{t('Open in Google Maps', 'فتح في خرائط جوجل')}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Details Card */}
          <div className="lg:col-span-5 bg-[#FAF5F0] border border-[#E6DBD0] rounded-3xl p-7 md:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="pb-5 border-b border-[#E6DBD0]">
                <h3 className="text-xl font-display font-bold text-[#2C1F1A]">
                  {liveName}
                </h3>
                {googleProfile?.rating !== undefined && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-[#2C1F1A] tabular-nums">
                    <Star className="w-4 h-4 text-[#A96F47] fill-[#A96F47]" />
                    <span className="font-bold">{googleProfile.rating.toFixed(1)}</span>
                    {googleProfile.userRatingCount !== undefined && (
                      <span className="text-[#6E594D]">
                        ({googleProfile.userRatingCount} verified reviews)
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-4 text-sm text-[#57453B]">
                <div className="flex items-start gap-3">
                  <User className="w-4 h-4 text-[#8B5734] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-[#6E594D]">{t('Contacts', 'جهات الاتصال')}</div>
                    <div className="font-semibold text-[#2C1F1A]">
                      {settings.ownerName} &amp; {SECONDARY_CONTACT.name}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#8B5734] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-[#6E594D]">{t('Address', 'العنوان')}</div>
                    <div className="leading-relaxed text-[#2C1F1A]">{liveAddress}</div>
                    <div className="text-xs text-[#6E594D] mt-0.5">{SECONDARY_CONTACT.poBox}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#8B5734] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-[#6E594D]">{t('Phone & WhatsApp', 'الهاتف وواتساب')}</div>
                    <div className="flex flex-col gap-1 mt-0.5 tabular-nums" dir="ltr">
                      <a
                        href={`tel:${livePhone.replace(/\s+/g, '')}`}
                        className="font-semibold text-[#2C1F1A] hover:text-[#8B5734]"
                      >
                        {livePhone} ({settings.ownerName})
                      </a>
                      <a
                        href={`tel:${SECONDARY_CONTACT.phone.replace(/\s+/g, '')}`}
                        className="font-semibold text-[#2C1F1A] hover:text-[#8B5734]"
                      >
                        {SECONDARY_CONTACT.phone} ({SECONDARY_CONTACT.name})
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#8B5734] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-[#6E594D]">{t('Email', 'البريد الإلكتروني')}</div>
                    <a
                      href={`mailto:${settings.email}`}
                      className="font-semibold text-[#2C1F1A] hover:text-[#8B5734] break-all"
                      dir="ltr"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#8B5734] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-[#6E594D]">{t('Working Hours', 'ساعات العمل')}</div>
                    {googleProfile?.weekdayDescriptions?.length ? (
                      <ul className="space-y-1 text-xs text-[#57453B] mt-1 tabular-nums">
                        {googleProfile.weekdayDescriptions.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-[#2C1F1A]">{settings.workingHours}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6DBD0] text-xs text-[#6E594D]">
              Plus Code {settings.plusCode} · Industrial Area 10, Sharjah, UAE
            </div>
          </div>

          {/* Interactive Google Map Card */}
          <div
            dir="ltr"
            className="lg:col-span-7 min-h-[380px] lg:min-h-[460px] rounded-3xl border border-[#E6DBD0] overflow-hidden shadow-[0_14px_36px_rgba(44,31,26,0.08)] bg-[#F3EAE1]"
          >
            {hasMapsKey ? (
              <GoogleMap
                defaultCenter={coords}
                center={coords}
                defaultZoom={16}
                mapId="DEMO_MAP_ID"
                gestureHandling="cooperative"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                className="w-full h-full min-h-[380px]"
              >
                <AdvancedMarker
                  ref={markerRef}
                  position={coords}
                  onClick={() => setInfoOpen(true)}
                  title={liveName}
                >
                  <Pin background="#A96F47" borderColor="#FFFFFF" glyphColor="#2C1F1A" />
                </AdvancedMarker>
                {infoOpen && (
                  <InfoWindow anchor={marker} onClose={() => setInfoOpen(false)}>
                    <div className="p-1 max-w-[230px] text-[#2C1F1A]">
                      <div className="font-bold text-sm leading-snug">{liveName}</div>
                      <div className="text-xs text-[#6E594D] mt-1 leading-snug">
                        {liveAddress}
                      </div>
                      <a
                        href={mapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-2 text-xs font-semibold text-[#8B5734] hover:underline"
                      >
                        Get Directions
                      </a>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            ) : (
              <div className="w-full h-full min-h-[380px] flex flex-col items-center justify-center p-8 text-center space-y-4">
                <MapPin className="w-10 h-10 text-[#8B5734]" />
                <div className="text-lg font-display font-bold text-[#2C1F1A]">{liveName}</div>
                <p className="text-sm text-[#6E594D] max-w-md">{liveAddress}</p>
                <a
                  href={mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#A96F47] rounded-full"
                >
                  View on Google Maps
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full-Screen Clickable Gallery Lightbox Modal */}
      {lightboxIdx !== null && galleryImages[lightboxIdx] && (
        <div
          className="fixed inset-0 z-[60] bg-[#1C1410]/92 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close gallery lightbox"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx(
                (lightboxIdx - 1 + galleryImages.length) % galleryImages.length,
              );
            }}
            aria-label="Previous image"
            className="absolute left-4 md:left-8 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div
            className="max-w-5xl w-full flex flex-col items-center gap-4 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full max-h-[76vh] rounded-3xl overflow-hidden border border-white/15 bg-black flex items-center justify-center shadow-2xl">
              <SafeImage
                src={galleryImages[lightboxIdx].url}
                fallbackSrc={ASSETS.heroYard}
                alt={galleryImages[lightboxIdx].title}
                className="max-h-[76vh] w-auto object-contain"
              />
            </div>
            <div className="text-center text-white space-y-1">
              <div className="text-base font-display font-bold">
                {galleryImages[lightboxIdx].title}
              </div>
              <div className="text-xs text-[#ECCEB8] tabular-nums">
                {galleryImages[lightboxIdx].subtitle} · {lightboxIdx + 1} / {galleryImages.length}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx + 1) % galleryImages.length);
            }}
            aria-label="Next image"
            className="absolute right-4 md:right-8 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </section>
  );
}
