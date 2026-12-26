import { useState } from 'react';
import { ExternalLink, MapPin, MessageCircle, Navigation, Phone, Star, User, X } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import type { GoogleBusinessProfile, SiteSettings } from '../types';

interface FloatingQuickActionsProps {
  settings: SiteSettings;
  googleProfile: GoogleBusinessProfile | null;
}

export function FloatingQuickActions({
  settings,
  googleProfile,
}: FloatingQuickActionsProps) {
  const { t } = useLanguage();
  const [activePopup, setActivePopup] = useState<'whatsapp' | 'location' | null>(null);

  const liveName = googleProfile?.displayName || settings.businessName;
  const liveAddress = googleProfile?.formattedAddress || settings.address;
  const livePhone =
    settings.phone ||
    googleProfile?.internationalPhoneNumber ||
    googleProfile?.nationalPhoneNumber ||
    settings.whatsapp ||
    '+971 504374360';
  const mapsUrl = googleProfile?.googleMapsURI || settings.mapsUrl;

  const digits = (settings.whatsapp || livePhone || '').replace(/[^\d]/g, '');
  const defaultMsg = encodeURIComponent(
    `Hello ${liveName}, I would like to inquire about scrap metal rates and pickup in Sharjah.`,
  );
  const whatsappUrl = digits
    ? `https://wa.me/${digits}?text=${defaultMsg}`
    : `mailto:${settings.email}?subject=${encodeURIComponent('Scrap Metal Quote Inquiry')}`;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Popup Card for WhatsApp */}
      {activePopup === 'whatsapp' && (
        <div className="animate-fade-up w-[290px] bg-white border border-[#E6DBD0] rounded-2xl shadow-2xl overflow-hidden mb-1">
          <div className="bg-[#25D366] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-display font-bold leading-tight truncate">
                {t('WhatsApp Support', 'دعم واتساب')}
              </div>
              <div className="text-[11px] text-white/90 truncate">{liveName}</div>
            </div>
            <button
              type="button"
              onClick={() => setActivePopup(null)}
              aria-label="Close WhatsApp popup"
              className="p-1 text-white/85 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4 space-y-3 text-sm text-[#2C1F1A]">
            <p className="text-xs text-[#6E594D] leading-relaxed">
              {t(
                `Send photos of your copper, aluminum, steel, cables, or appliances for a fast quote from ${settings.ownerName}'s team.`,
                `أرسل صور النحاس والألمنيوم والحديد والكابلات أو الأجهزة للحصول على تسعيرة سريعة من فريق ${settings.ownerName}.`,
              )}
            </p>
            <div className="space-y-1.5 text-xs font-medium text-[#2C1F1A] tabular-nums" dir="ltr">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#8B5734]" />
                <span>{livePhone} ({settings.ownerName})</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#8B5734]" />
                <span>+971 502038353 (Saindad Khan)</span>
              </div>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#25D366] hover:bg-[#1EBE5B] rounded-xl transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t('Start WhatsApp Chat', 'ابدأ محادثة واتساب')}</span>
            </a>
          </div>
        </div>
      )}

      {/* Popup Card for Sharjah Yard / Directions */}
      {activePopup === 'location' && (
        <div className="animate-fade-up w-[300px] bg-white border border-[#E6DBD0] rounded-2xl shadow-2xl overflow-hidden mb-1">
          <div className="bg-[#2C1F1A] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-display font-bold leading-tight truncate">
                {t('Visit Our Sharjah Yard', 'زيارة ساحتنا في الشارقة')}
              </div>
              <div className="text-[11px] text-[#ECCEB8] truncate">
                {t('Instant Directions & Live Rating', 'الاتجاهات المباشرة والتقييم')}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActivePopup(null)}
              aria-label="Close directions popup"
              className="p-1 text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4 space-y-3 text-xs text-[#2C1F1A]">
            <div className="font-display font-bold text-sm">{liveName}</div>
            <div className="flex items-center gap-1.5 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#A96F47] text-[#A96F47]" />
              <span className="font-semibold">
                {googleProfile?.rating !== undefined ? googleProfile.rating.toFixed(1) : '5.0'}
              </span>
              <span className="text-[#6E594D]">
                {googleProfile?.userRatingCount !== undefined
                  ? `(${googleProfile.userRatingCount} verified reviews)`
                  : 'Trusted Sharjah Scrap Yard'}
              </span>
            </div>
            <div className="flex items-start gap-2 text-[#6E594D]">
              <User className="w-3.5 h-3.5 mt-0.5 text-[#8B5734] shrink-0" />
              <span>{settings.ownerName} &amp; Saindad Khan</span>
            </div>
            <div className="flex items-start gap-2 text-[#6E594D]">
              <MapPin className="w-3.5 h-3.5 mt-0.5 text-[#8B5734] shrink-0" />
              <span className="leading-snug">{liveAddress}</span>
            </div>
            <div className="space-y-1 text-[#2C1F1A] font-medium tabular-nums">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#8B5734] shrink-0" />
                <a href={`tel:${livePhone.replace(/\s+/g, '')}`} className="hover:underline">
                  {livePhone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#8B5734] shrink-0" />
                <a href="tel:+971502038353" className="hover:underline">
                  +971 502038353
                </a>
              </div>
            </div>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#A96F47] hover:bg-[#8B5734] rounded-xl transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{t('Get Directions on Map', 'عرض الاتجاهات على الخريطة')}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}

      {/* Persistent Echo-Style Floating Action Buttons */}
      <div className="flex flex-col items-end gap-3">
        {/* Visit Yard / Directions Button */}
        <div className="relative flex items-center gap-2 group">
          <button
            type="button"
            onClick={() => setActivePopup((p) => (p === 'location' ? null : 'location'))}
            className="inline-flex items-center gap-1.5 bg-white border border-[#E6DBD0] text-[#2C1F1A] text-[11px] sm:text-xs font-semibold px-3 sm:px-3.5 py-1.5 rounded-full shadow-md hover:bg-[#FAF5F0] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Navigation className="w-3 h-3 text-[#A96F47]" />
            <span>{t('Visit Yard & Reviews', 'زيارة الساحة')}</span>
          </button>
          <div className="relative shrink-0">
            <span
              className="echo-ring absolute inset-0 rounded-full bg-[#A96F47]"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => setActivePopup((p) => (p === 'location' ? null : 'location'))}
              aria-label="Visit our Sharjah yard and get directions"
              className="relative w-12 h-12 rounded-full bg-[#2C1F1A] hover:bg-[#A96F47] text-white shadow-xl flex items-center justify-center transition-colors cursor-pointer"
            >
              <MapPin className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* WhatsApp Button */}
        <div className="relative flex items-center gap-2 group">
          <button
            type="button"
            onClick={() => setActivePopup((p) => (p === 'whatsapp' ? null : 'whatsapp'))}
            className="inline-flex items-center gap-1.5 bg-white border border-[#E6DBD0] text-[#2C1F1A] text-[11px] sm:text-xs font-semibold px-3 sm:px-3.5 py-1.5 rounded-full shadow-md hover:bg-[#FAF5F0] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>{t('Quick Rate on WhatsApp', 'سعر عبر واتساب')}</span>
          </button>
          <div className="relative">
            <span
              className="echo-ring absolute inset-0 rounded-full bg-[#25D366]"
              aria-hidden="true"
              style={{ animationDelay: '0.9s' }}
            />
            <button
              type="button"
              onClick={() => setActivePopup((p) => (p === 'whatsapp' ? null : 'whatsapp'))}
              aria-label="Get a quick rate on WhatsApp"
              className="relative w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#1EBE5B] text-white shadow-xl flex items-center justify-center transition-colors cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
