import { type FormEvent, useEffect, useRef, useState } from 'react';
import { CheckCircle2, ImagePlus, Trash2, X } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { compressScrapImage } from '../lib/imageUpload';

interface QuoteModalProps {
  open: boolean;
  initialMaterial?: string;
  businessName: string;
  onClose: () => void;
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

export function QuoteModal({
  open,
  initialMaterial,
  businessName,
  onClose,
  onSubmitInquiry,
}: QuoteModalProps) {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [material, setMaterial] = useState(initialMaterial || 'Copper / Non-Ferrous');
  const [quantity, setQuantity] = useState('');
  const [message, setMessage] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [uploadingImgs, setUploadingImgs] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setSubmitted(false);
      setError('');
      if (initialMaterial) setMaterial(initialMaterial);
    }
  }, [open, initialMaterial]);

  if (!open) return null;

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError('');
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      setError(t(`You can upload up to ${MAX_IMAGES} photos.`, `يمكنك رفع حتى ${MAX_IMAGES} صور كحد أقصى.`));
      return;
    }
    const chosen = Array.from(files).slice(0, remaining);
    setUploadingImgs(true);
    try {
      const compressed: string[] = [];
      for (const file of chosen) {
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
          'Please enter valid name, email, and phone number.',
          'يرجى إدخال الاسم والبريد الإلكتروني ورقم الهاتف بشكل صحيح.',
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
      setEmail('');
      setPhone('');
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
      className="fixed inset-0 z-50 bg-[#2C1F1A]/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E6DBD0] rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl max-h-[92vh] overflow-y-auto text-[#2C1F1A]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#EFE6DD]">
          <div>
            <h2 className="text-xl font-display font-bold">
              {t('Request Scrap Quote & Send Photos', 'اطلب تسعيرة وأرسل صور الخردة')}
            </h2>
            <p className="text-xs text-[#6E594D] mt-1">{businessName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close quote modal', 'إغلاق نموذج التسعيرة')}
            className="p-1.5 text-[#6E594D] hover:text-[#2C1F1A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-10 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-[#A96F47] mx-auto" />
            <div className="text-lg font-display font-bold">
              {t('Quote Request Sent', 'تم إرسال طلب التسعيرة بنجاح')}
            </div>
            <p className="text-sm text-[#6E594D]">
              {t(
                'Our Sharjah team has received your details and photos and will respond shortly.',
                'استلم فريقنا في الشارقة بياناتك وصور الخردة وسيتواصل معك قريباً.',
              )}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 text-sm font-semibold bg-[#2C1F1A] text-white rounded-full cursor-pointer"
            >
              {t('Done', 'تم')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block space-y-1 text-xs">
              <span className="text-[#57453B] font-medium">
                {t('Name / Company *', 'الاسم / الشركة *')}
              </span>
              <input
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('Your name or company', 'الاسم الكامل أو اسم الشركة')}
                className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47]"
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1 text-xs">
                <span className="text-[#57453B] font-medium">
                  {t('Phone / WhatsApp *', 'رقم الهاتف / واتساب *')}
                </span>
                <input
                  type="tel"
                  required
                  maxLength={40}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+971 5X XXX XXXX"
                  className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47]"
                />
              </label>
              <label className="block space-y-1 text-xs">
                <span className="text-[#57453B] font-medium">
                  {t('Email / Gmail *', 'البريد الإلكتروني / Gmail *')}
                </span>
                <input
                  type="email"
                  required
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47]"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1 text-xs">
                <span className="text-[#57453B] font-medium">
                  {t('Material', 'نوع الخردة / المعدن')}
                </span>
                <input
                  type="text"
                  maxLength={80}
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47]"
                />
              </label>
              <label className="block space-y-1 text-xs">
                <span className="text-[#57453B] font-medium">
                  {t('Est. Weight', 'الوزن التقريبي')}
                </span>
                <input
                  type="text"
                  maxLength={60}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder={t('e.g., 3 Tons', 'مثال: 3 طن')}
                  className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47]"
                />
              </label>
            </div>

            {/* Scrap Photo Upload Section */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#57453B] font-medium">
                  {t('Upload Scrap Photos (Optional)', 'رفع صور الخردة (اختياري)')}
                </span>
                <span className="text-[#8A7568]">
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
                className="w-full border-2 border-dashed border-[#D9C7B7] hover:border-[#A96F47] bg-[#FAF5F0] rounded-2xl px-4 py-4 flex items-center justify-center gap-2.5 text-[#57453B] hover:text-[#2C1F1A] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-5 h-5 text-[#A96F47]" />
                <span className="font-medium">
                  {uploadingImgs
                    ? t('Optimizing photos...', 'جاري تجهيز الصور...')
                    : t('Choose Photos from Phone or PC', 'اختر صور من الهاتف أو الكمبيوتر')}
                </span>
              </button>

              {images.length > 0 && (
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {images.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-square rounded-xl overflow-hidden border border-[#E6DBD0] group"
                    >
                      <img src={src} alt={`Scrap preview ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={t('Remove photo', 'حذف الصورة')}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-[#2C1F1A]/80 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label className="block space-y-1 text-xs">
              <span className="text-[#57453B] font-medium">
                {t('Notes / Pickup Area *', 'ملاحظات / موقع الاستلام *')}
              </span>
              <textarea
                rows={3}
                required
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t(
                  'Share scrap condition, pickup location in Sharjah/UAE...',
                  'اذكر حالة الخردة وموقع الاستلام في الشارقة أو الإمارات...',
                )}
                className="w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2.5 text-sm text-[#2C1F1A] focus:outline-none focus:border-[#A96F47]"
              />
            </label>
            {error && <div className="text-xs text-red-700">{error}</div>}
            <button
              type="submit"
              disabled={submitting || uploadingImgs}
              className="w-full py-3 text-sm font-semibold bg-[#A96F47] hover:bg-[#8B5734] text-white rounded-full disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting
                ? t('Sending...', 'جاري الإرسال...')
                : t('Send Quote Request', 'إرسال طلب التسعيرة')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
