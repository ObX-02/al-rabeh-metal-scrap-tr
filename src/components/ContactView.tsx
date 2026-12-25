import { type FormEvent, useRef, useState } from 'react';
import { CheckCircle2, ImagePlus, Trash2 } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { compressScrapImage } from '../lib/imageUpload';
import type { GoogleBusinessProfile, SiteSettings } from '../types';
import { LocationMapSection } from './LocationMapSection';

interface ContactViewProps {
  settings: SiteSettings;
  googleProfile: GoogleBusinessProfile | null;
  hasMapsKey: boolean;
  onSubmitInquiry: (data: {
    name: string;
    email: string;
    phone: string;
    material: string;
    quantity: string;
    message: string;
    images?: string[];
  }) => Promise<void>;
}

const MAX_IMAGES = 4;

export function ContactView({
  settings,
  googleProfile,
  hasMapsKey,
  onSubmitInquiry,
}: ContactViewProps) {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [material, setMaterial] = useState('Copper / Non-Ferrous');
  const [quantity, setQuantity] = useState('');
  const [message, setMessage] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [uploadingImgs, setUploadingImgs] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError('');
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      setError(t(`You can upload up to ${MAX_IMAGES} photos.`, `يمكنك رفع حتى ${MAX_IMAGES} صور كحد أقصى.`));
      return;
    }
    setUploadingImgs(true);
    try {
      const compressed: string[] = [];
      for (const file of Array.from(files).slice(0, remaining)) {
        compressed.push(await compressScrapImage(file));
      }
      setImages((prev) => [...prev, ...compressed].slice(0, MAX_IMAGES));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Unable to process selected photo.', 'تعذّر معالجة الصورة المختارة.'),
      );
    } finally {
      setUploadingImgs(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError(t('Please enter your name.', 'يرجى إدخال الاسم.'));
      return;
    }
    if (!email.includes('@')) {
      setError(t('Please enter a valid email address.', 'يرجى إدخال بريد إلكتروني صحيح.'));
      return;
    }
    if (phone.trim().length < 5) {
      setError(t('Please enter your phone or WhatsApp number.', 'يرجى إدخال رقم الهاتف أو واتساب.'));
      return;
    }
    if (message.trim().length < 5) {
      setError(t('Please share brief details about your scrap material.', 'يرجى كتابة تفاصيل بسيطة عن الخردة.'));
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitInquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        material,
        quantity: quantity.trim(),
        message: message.trim(),
        images: images.length > 0 ? images : undefined,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setQuantity('');
      setMessage('');
      setImages([]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Could not send inquiry. Please contact us directly by email.', 'تعذر إرسال الطلب، يرجى التواصل عبر البريد الإلكتروني.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF5F0] pt-24 md:pt-28">
      <section className="max-w-[1380px] mx-auto px-6 md:px-10 pb-14">
        <p className="text-xs font-semibold text-[#8B5734]">
          {t('Get in Touch · Sharjah Industrial Area 10', 'تواصل معنا · المنطقة الصناعية 10، الشارقة')}
        </p>
        <h1 className="mt-2 text-3xl md:text-5xl font-display font-extrabold text-[#2C1F1A] tracking-tight">
          {t('Contact & Scrap Valuation', 'التواصل وتقييم الخردة')}
        </h1>
        <p className="mt-3 text-sm md:text-base text-[#6E594D] max-w-2xl">
          {t(
            `Send material details, photos, estimated weight, or pickup location for a fast commercial quote from ${settings.ownerName}'s team.`,
            `أرسل تفاصيل وصور الخردة والوزن التقريبي وموقع الاستلام للحصول على تسعيرة سريعة من فريق ${settings.ownerName}.`,
          )}
        </p>

        <div className="mt-10 max-w-3xl bg-white border border-[#E6DBD0] rounded-3xl p-7 md:p-10 shadow-[0_14px_36px_rgba(44,31,26,0.06)]">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#A96F47] mx-auto" />
              <h2 className="text-xl font-display font-bold text-[#2C1F1A]">
                {t('Inquiry Received', 'تم استلام طلبك بنجاح')}
              </h2>
              <p className="text-sm text-[#6E594D] max-w-md mx-auto">
                {t(
                  `Thank you for contacting ${settings.businessName}. Our team will review your request and reply promptly.`,
                  `شكراً لتواصلك مع ${settings.businessName}. سيراجع فريقنا طلبك ويرد عليك في أقرب وقت.`,
                )}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-6 py-2.5 text-sm font-semibold border border-[#E6DBD0] rounded-full text-[#2C1F1A] hover:border-[#A96F47] transition-colors cursor-pointer"
              >
                {t('Send Another Request', 'إرسال طلب آخر')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <label className="block space-y-1.5 text-sm">
                  <span className="text-[#57453B] font-medium">{t('Full Name *', 'الاسم الكامل *')}</span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('Your name or company', 'اسمك أو اسم الشركة')}
                    className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-4 py-2.5 text-[#2C1F1A] text-sm focus:outline-none focus:border-[#A96F47]"
                  />
                </label>
                <label className="block space-y-1.5 text-sm">
                  <span className="text-[#57453B] font-medium">{t('Phone / WhatsApp *', 'الهاتف / واتساب *')}</span>
                  <input
                    type="tel"
                    required
                    maxLength={40}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+971 5X XXX XXXX"
                    className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-4 py-2.5 text-[#2C1F1A] text-sm focus:outline-none focus:border-[#A96F47]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <label className="block space-y-1.5 text-sm">
                  <span className="text-[#57453B] font-medium">{t('Email / Gmail *', 'البريد الإلكتروني / Gmail *')}</span>
                  <input
                    type="email"
                    required
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-4 py-2.5 text-[#2C1F1A] text-sm focus:outline-none focus:border-[#A96F47]"
                  />
                </label>
                <label className="block space-y-1.5 text-sm">
                  <span className="text-[#57453B] font-medium">{t('Material Type', 'نوع المعدن')}</span>
                  <select
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-4 py-2.5 text-[#2C1F1A] text-sm focus:outline-none focus:border-[#A96F47]"
                  >
                    <option value="Copper / Non-Ferrous">{t('Copper / Non-Ferrous', 'نحاس / معادن غير حديدية')}</option>
                    <option value="Heavy Melting Steel (HMS)">{t('Heavy Melting Steel (HMS)', 'حديد ثقيل (HMS)')}</option>
                    <option value="Aluminum Extrusions">{t('Aluminum Extrusions', 'ألمنيوم وبروفيلات')}</option>
                    <option value="Brass & Bronze">{t('Brass & Bronze', 'نحاس أصفر وبرونز')}</option>
                    <option value="Stainless Steel 304/316">{t('Stainless Steel 304/316', 'ستانلس ستيل 304/316')}</option>
                    <option value="Armored Electrical Cables">{t('Armored Electrical Cables', 'كابلات كهربائية مسلحة')}</option>
                    <option value="Factory / Warehouse Clearance">{t('Factory / Warehouse Clearance', 'تصفية مصانع ومستودعات')}</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1.5 text-sm">
                <span className="text-[#57453B] font-medium">{t('Estimated Quantity / Weight', 'الكمية / الوزن التقريبي')}</span>
                <input
                  type="text"
                  maxLength={60}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder={t('e.g., 5 tons, 1 full warehouse', 'مثال: 5 طن أو مستودع كامل')}
                  className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-4 py-2.5 text-[#2C1F1A] text-sm focus:outline-none focus:border-[#A96F47]"
                />
              </label>

              {/* Upload Scrap Photos */}
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#57453B] font-medium">
                    {t('Upload Scrap Photos (Optional)', 'رفع صور الخردة (اختياري)')}
                  </span>
                  <span className="text-xs text-[#8A7568]">
                    {images.length}/{MAX_IMAGES}
                  </span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => void handleFilesSelected(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingImgs || images.length >= MAX_IMAGES}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-[#D9C7B7] hover:border-[#A96F47] bg-[#FAF5F0] rounded-2xl px-4 py-5 flex items-center justify-center gap-2.5 text-sm text-[#57453B] hover:text-[#2C1F1A] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-5 h-5 text-[#A96F47]" />
                  <span className="font-medium">
                    {uploadingImgs
                      ? t('Optimizing photos...', 'جاري تجهيز الصور...')
                      : t('Upload Photos of Your Scrap (JPG / PNG)', 'ارفع صور الخردة (JPG / PNG)')}
                  </span>
                </button>
                {images.length > 0 && (
                  <div className="grid grid-cols-4 gap-3 pt-1">
                    {images.map((src, idx) => (
                      <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-[#E6DBD0]">
                        <img src={src} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#2C1F1A]/80 text-white flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="block space-y-1.5 text-sm">
                <span className="text-[#57453B] font-medium">{t('Details & Pickup Location *', 'التفاصيل وموقع الاستلام *')}</span>
                <textarea
                  rows={4}
                  required
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t(
                    'Describe material grade, loading access, and preferred pickup date...',
                    'اذكر نوع الخردة وطريقة التحميل والتاريخ المناسب للاستلام...',
                  )}
                  className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-4 py-2.5 text-[#2C1F1A] text-sm focus:outline-none focus:border-[#A96F47] resize-y"
                />
              </label>

              {error && (
                <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || uploadingImgs}
                className="px-8 py-3 text-sm font-semibold bg-[#A96F47] hover:bg-[#8B5734] text-white rounded-full disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting
                  ? t('Sending...', 'جاري الإرسال...')
                  : t('Submit Valuation Request', 'إرسال طلب التقييم')}
              </button>
            </form>
          )}
        </div>
      </section>

      <LocationMapSection
        settings={settings}
        googleProfile={googleProfile}
        hasMapsKey={hasMapsKey}
      />
    </div>
  );
}
