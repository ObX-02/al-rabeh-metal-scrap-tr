import { type FormEvent, useRef, useState } from 'react';
import { CheckCircle2, ImagePlus, Send, Trash2 } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { compressScrapImage } from '../lib/imageUpload';

interface InlineQuoteFormProps {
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

export function InlineQuoteForm({ onSubmitInquiry }: InlineQuoteFormProps) {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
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
      setError(
        t(`You can upload up to ${MAX_IMAGES} photos.`, `يمكنك رفع حتى ${MAX_IMAGES} صور كحد أقصى.`),
      );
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
    if (name.trim().length < 2 || !email.includes('@') || phone.trim().length < 5) {
      setError(
        t(
          'Please enter valid name, phone number, and email.',
          'يرجى إدخال الاسم ورقم الهاتف والبريد الإلكتروني بشكل صحيح.',
        ),
      );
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
        message: message.trim() || `Requesting quote for ${material}.`,
        images: images.length > 0 ? images : undefined,
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setQuantity('');
      setMessage('');
      setImages([]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Unable to send quote request.', 'تعذر إرسال طلب التسعيرة.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="quote-form"
      className="mt-8 bg-white/95 backdrop-blur-md border border-[#E6DBD0] rounded-3xl p-6 md:p-8 shadow-[0_18px_46px_rgba(44,31,26,0.10)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-[#EFE6DD]">
        <div>
          <h2 className="text-xl md:text-2xl font-display font-extrabold text-[#2C1F1A]">
            {t('Send Your Scrap Details & Photos', 'أرسل تفاصيل وصور الخردة مباشرة')}
          </h2>
          <p className="text-xs md:text-sm text-[#6E594D] mt-1">
            {t(
              'Enter your details and attach up to 4 scrap photos — our Sharjah team replies fast.',
              'أدخل بياناتك وأرفق حتى 4 صور للخردة وسيتواصل معك فريقنا في الشارقة بسرعة.',
            )}
          </p>
        </div>
        <span className="text-xs font-semibold text-[#8B5734] bg-[#F3EAE1] border border-[#E6DBD0] px-3.5 py-1.5 rounded-full w-fit shrink-0">
          {t('Free Valuation', 'تقييم مجاني')}
        </span>
      </div>

      {submitted ? (
        <div className="py-8 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-[#A96F47] mx-auto" />
          <div className="text-lg font-display font-bold text-[#2C1F1A]">
            {t('Quote Request & Photos Sent!', 'تم إرسال الطلب والصور بنجاح!')}
          </div>
          <p className="text-sm text-[#6E594D]">
            {t(
              'Our Sharjah yard team has received your inquiry and will contact you shortly.',
              'استلم فريقنا في الشارقة طلبك وسيتواصل معك في أقرب وقت.',
            )}
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="px-6 py-2 text-xs font-semibold bg-[#2C1F1A] text-white rounded-full hover:bg-[#A96F47] transition-colors cursor-pointer"
          >
            {t('Send Another Inquiry', 'إرسال طلب آخر')}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <label className="block space-y-1 text-xs">
              <span className="text-[#57453B] font-semibold">
                {t('Full Name / Company *', 'الاسم / الشركة *')}
              </span>
              <input
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('Your name', 'الاسم الكامل')}
                className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47] focus:bg-white"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="text-[#57453B] font-semibold">
                {t('Phone / WhatsApp *', 'الهاتف / واتساب *')}
              </span>
              <input
                type="tel"
                required
                maxLength={40}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+971 5X XXX XXXX"
                dir="ltr"
                className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47] focus:bg-white"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="text-[#57453B] font-semibold">
                {t('Email / Gmail *', 'البريد الإلكتروني / Gmail *')}
              </span>
              <input
                type="email"
                required
                maxLength={120}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
                dir="ltr"
                className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47] focus:bg-white"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="text-[#57453B] font-semibold">
                {t('Scrap Material', 'نوع الخردة')}
              </span>
              <select
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47] focus:bg-white"
              >
                <option value="Copper / Non-Ferrous">{t('Copper / Non-Ferrous', 'نحاس / معادن غير حديدية')}</option>
                <option value="Heavy Melting Steel (HMS)">{t('Heavy Steel (HMS)', 'حديد ثقيل (HMS)')}</option>
                <option value="Aluminum Extrusions">{t('Aluminum Extrusions', 'ألمنيوم وبروفيلات')}</option>
                <option value="Brass & Bronze">{t('Brass & Bronze', 'نحاس أصفر وبرونز')}</option>
                <option value="Stainless Steel 304/316">{t('Stainless Steel', 'ستانلس ستيل')}</option>
                <option value="Armored Electrical Cables">{t('Armored Cables', 'كابلات مسلحة')}</option>
                <option value="Factory / Warehouse Clearance">{t('Factory Clearance', 'تصفية مصانع ومستودعات')}</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-end">
            <label className="lg:col-span-2 block space-y-1 text-xs">
              <span className="text-[#57453B] font-semibold">
                {t('Est. Weight', 'الوزن التقريبي')}
              </span>
              <input
                type="text"
                maxLength={60}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder={t('e.g., 2 Tons', 'مثال: 2 طن')}
                className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47] focus:bg-white"
              />
            </label>

            <label className="lg:col-span-4 block space-y-1 text-xs">
              <span className="text-[#57453B] font-semibold">
                {t('Notes / Pickup Location', 'تفاصيل / موقع الاستلام')}
              </span>
              <input
                type="text"
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('Location in Sharjah / UAE & details...', 'الموقع في الشارقة أو الإمارات...')}
                className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47] focus:bg-white"
              />
            </label>

            <div className="lg:col-span-4 space-y-1 text-xs">
              <span className="text-[#57453B] font-semibold flex items-center justify-between">
                <span>{t('Upload Scrap Photos', 'رفع صور الخردة')}</span>
                <span className="text-[#8A7568]">
                  {images.length}/{MAX_IMAGES}
                </span>
              </span>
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
                className="w-full h-[42px] border-2 border-dashed border-[#D9C7B7] hover:border-[#A96F47] bg-[#FAF5F0] rounded-xl px-3 flex items-center justify-center gap-2 text-xs font-semibold text-[#57453B] hover:text-[#2C1F1A] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 text-[#A96F47] shrink-0" />
                <span className="truncate">
                  {uploadingImgs
                    ? t('Optimizing...', 'جاري التحميل...')
                    : t('Attach Photos (Phone / PC)', 'أرفق صور من جهازك')}
                </span>
              </button>
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                disabled={submitting || uploadingImgs}
                className="w-full h-[42px] inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold bg-[#A96F47] hover:bg-[#8B5734] text-white rounded-xl shadow-[0_8px_20px_rgba(169,111,71,0.28)] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>{submitting ? t('Sending...', 'إرسال...') : t('Submit', 'إرسال')}</span>
              </button>
            </div>
          </div>

          {images.length > 0 && (
            <div className="flex flex-wrap gap-2.5 pt-1">
              {images.map((src, idx) => (
                <div
                  key={idx}
                  className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#E6DBD0] shadow-xs"
                >
                  <img
                    src={src}
                    alt={`Scrap preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={t('Remove photo', 'حذف الصورة')}
                    className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-[#2C1F1A]/85 text-white flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {error && <div className="text-xs text-red-700 font-medium">{error}</div>}
        </form>
      )}
    </div>
  );
}
