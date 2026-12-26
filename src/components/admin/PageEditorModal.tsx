import { type FormEvent, useState } from 'react';
import { Languages, Loader2, X } from 'lucide-react';
import { autoTranslateEnToAr } from '../../lib/autoTranslate';
import { slugify } from '../../lib/seo';
import type {
  CmsPage,
  PageCategory,
  RobotsDirective,
  SchemaType,
} from '../../types';

interface PageEditorModalProps {
  initialPage: CmsPage | null;
  initialTab?: 'content' | 'arabic' | 'seo';
  availablePhotos: string[];
  onClose: () => void;
  onSave: (page: Omit<CmsPage, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) => Promise<void>;
}

const INPUT_CLS =
  'w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2 text-sm text-[#2C1F1A] placeholder:text-[#9A8577] focus:outline-none focus:border-[#A96F47] focus:bg-white transition-colors';

export function PageEditorModal({
  initialPage,
  initialTab = 'content',
  availablePhotos,
  onClose,
  onSave,
}: PageEditorModalProps) {
  const isNew = !initialPage;
  const [tab, setTab] = useState<'content' | 'arabic' | 'seo'>(initialTab);
  const [title, setTitle] = useState(initialPage?.title || '');
  const [slug, setSlug] = useState(initialPage?.slug || '');
  const [navLabel, setNavLabel] = useState(initialPage?.navLabel || '');
  const [category, setCategory] = useState<PageCategory>(initialPage?.category || 'service');
  const [heroHeadline, setHeroHeadline] = useState(initialPage?.heroHeadline || '');
  const [heroSubtitle, setHeroSubtitle] = useState(initialPage?.heroSubtitle || '');
  const [heroImage, setHeroImage] = useState(initialPage?.heroImage || '');
  const [bodyContent, setBodyContent] = useState(initialPage?.bodyContent || '');
  const [highlightsText, setHighlightsText] = useState(
    (initialPage?.highlights || []).join('\n'),
  );
  const [showInNav, setShowInNav] = useState(initialPage?.showInNav ?? false);
  const [showInServicesMenu, setShowInServicesMenu] = useState(
    initialPage?.showInServicesMenu ?? true,
  );
  const [order, setOrder] = useState(initialPage?.order ?? 10);
  const [published, setPublished] = useState(initialPage?.published ?? true);

  const [seoTitle, setSeoTitle] = useState(initialPage?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(initialPage?.seoDescription || '');
  const [seoKeywords, setSeoKeywords] = useState(initialPage?.seoKeywords || '');
  const [seoOgImage, setSeoOgImage] = useState(initialPage?.seoOgImage || '');
  const [seoCanonical, setSeoCanonical] = useState(initialPage?.seoCanonical || '');
  const [seoRobots, setSeoRobots] = useState<RobotsDirective>(
    initialPage?.seoRobots || 'index, follow',
  );
  const [seoSchemaType, setSeoSchemaType] = useState<SchemaType>(
    initialPage?.seoSchemaType || 'WebPage',
  );

  const [titleAr, setTitleAr] = useState(initialPage?.titleAr || '');
  const [navLabelAr, setNavLabelAr] = useState(initialPage?.navLabelAr || '');
  const [heroHeadlineAr, setHeroHeadlineAr] = useState(initialPage?.heroHeadlineAr || '');
  const [heroSubtitleAr, setHeroSubtitleAr] = useState(initialPage?.heroSubtitleAr || '');
  const [bodyContentAr, setBodyContentAr] = useState(initialPage?.bodyContentAr || '');
  const [highlightsArText, setHighlightsArText] = useState(
    (initialPage?.highlightsAr || []).join('\n'),
  );
  const [translating, setTranslating] = useState(false);
  const [translateNote, setTranslateNote] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleAutoTranslate = async () => {
    if (!title.trim() && !heroHeadline.trim() && !bodyContent.trim()) {
      setTranslateNote('Fill in the English Page Content tab first, then click Auto-Translate.');
      return;
    }
    setTranslating(true);
    setTranslateNote('');
    try {
      const [trTitle, trNav, trHead, trSub] = await Promise.all([
        title.trim() ? autoTranslateEnToAr(title) : Promise.resolve(''),
        (navLabel.trim() || title.trim())
          ? autoTranslateEnToAr(navLabel.trim() || title.trim())
          : Promise.resolve(''),
        heroHeadline.trim() ? autoTranslateEnToAr(heroHeadline) : Promise.resolve(''),
        heroSubtitle.trim() ? autoTranslateEnToAr(heroSubtitle) : Promise.resolve(''),
      ]);
      if (trTitle) setTitleAr(trTitle);
      if (trNav) setNavLabelAr(trNav);
      if (trHead) setHeroHeadlineAr(trHead);
      if (trSub) setHeroSubtitleAr(trSub);

      if (bodyContent.trim()) {
        const paras = bodyContent
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
          .slice(0, 6);
        const trParas: string[] = [];
        for (const p of paras) {
          trParas.push(await autoTranslateEnToAr(p));
        }
        setBodyContentAr(trParas.join('\n\n'));
      }

      const enHighlights = highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 8);
      if (enHighlights.length > 0) {
        const trHighlights: string[] = [];
        for (const h of enHighlights) {
          trHighlights.push(await autoTranslateEnToAr(h));
        }
        setHighlightsArText(trHighlights.join('\n'));
      }

      setTranslateNote('Arabic fields auto-translated. Review them and click Save to publish both languages.');
    } catch {
      setTranslateNote('Auto-translation could not reach the translation service. You can still type Arabic manually or retry.');
    } finally {
      setTranslating(false);
    }
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (isNew && !slug) {
      setSlug(slugify(val));
    }
    if (isNew && !navLabel) {
      setNavLabel(val.slice(0, 28));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanSlug = slugify(slug || title);
    if (!cleanSlug) {
      setError('A valid URL slug (letters, numbers, hyphens) is required.');
      return;
    }
    if (!title.trim() || !heroHeadline.trim()) {
      setError('Page title and hero headline are required.');
      return;
    }

    setSaving(true);
    try {
      const highlightsAr = highlightsArText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 10);

      const payload: Omit<CmsPage, 'createdAt' | 'updatedAt' | 'authorId'> = {
        id: initialPage?.id || cleanSlug,
        slug: cleanSlug,
        title: title.trim().slice(0, 120),
        navLabel: (navLabel.trim() || title.trim()).slice(0, 50),
        category,
        heroHeadline: heroHeadline.trim().slice(0, 160),
        heroSubtitle: heroSubtitle.trim().slice(0, 260),
        heroImage: heroImage.trim().slice(0, 600),
        bodyContent: bodyContent.slice(0, 12000),
        highlights: highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .slice(0, 10),
        showInNav,
        showInServicesMenu,
        order: Number(order) || 0,
        published,
        seoTitle: seoTitle.trim().slice(0, 120),
        seoDescription: seoDescription.trim().slice(0, 320),
        seoKeywords: seoKeywords.trim().slice(0, 300),
        seoOgImage: seoOgImage.trim().slice(0, 600),
        seoCanonical: seoCanonical.trim().slice(0, 300),
        seoRobots,
        seoSchemaType,
      };

      if (titleAr.trim()) payload.titleAr = titleAr.trim().slice(0, 140);
      if (navLabelAr.trim()) payload.navLabelAr = navLabelAr.trim().slice(0, 60);
      if (heroHeadlineAr.trim()) payload.heroHeadlineAr = heroHeadlineAr.trim().slice(0, 200);
      if (heroSubtitleAr.trim()) payload.heroSubtitleAr = heroSubtitleAr.trim().slice(0, 320);
      if (bodyContentAr.trim()) payload.bodyContentAr = bodyContentAr.slice(0, 12000);
      if (highlightsAr.length > 0) payload.highlightsAr = highlightsAr;

      await onSave(payload, isNew);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save page.');
    } finally {
      setSaving(false);
    }
  };

  const previewTitle = seoTitle || `${title || 'Page Title'} – AL RABEH METAL SCRAP TR`;
  const previewDesc =
    seoDescription ||
    heroSubtitle ||
    'Configure a meta description between 120 and 160 characters for strong search snippets.';
  const previewUrl =
    seoCanonical ||
    `https://al-rabeh-metal-scrap-tr.vercel.app/${category === 'service' ? 'services/' : ''}${slug || 'new-page'}`;

  return (
    <div className="fixed inset-0 z-50 bg-[#2C1F1A]/45 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-[#E6DBD0] rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFE6DD] bg-[#FAF5F0] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-display font-bold text-[#2C1F1A]">
              {isNew ? 'Add New Page' : `Edit Page: ${initialPage.title}`}
            </h2>
            <p className="text-xs text-[#6E594D]">
              Changes save to Firestore and publish live across navigation and SEO tags.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close page editor"
            className="p-2 rounded-full text-[#6E594D] hover:text-[#2C1F1A] hover:bg-[#EFE6DD] cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-3 flex items-center gap-6 border-b border-[#EFE6DD] text-sm bg-white overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('content')}
            className={`pb-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'content'
                ? 'border-[#A96F47] text-[#2C1F1A] font-semibold'
                : 'border-transparent text-[#6E594D] hover:text-[#2C1F1A]'
            }`}
          >
            Page Content &amp; Layout
          </button>
          <button
            type="button"
            onClick={() => setTab('arabic')}
            className={`pb-3 border-b-2 whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              tab === 'arabic'
                ? 'border-[#A96F47] text-[#2C1F1A] font-semibold'
                : 'border-transparent text-[#6E594D] hover:text-[#2C1F1A]'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>Arabic (Auto / Manual)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('seo')}
            className={`pb-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'seo'
                ? 'border-[#A96F47] text-[#2C1F1A] font-semibold'
                : 'border-transparent text-[#6E594D] hover:text-[#2C1F1A]'
            }`}
          >
            SEO &amp; Search Preview
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {tab === 'content' ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Page Title *</span>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g., E-Waste Recycling"
                    className={INPUT_CLS}
                  />
                </label>
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">URL Slug *</span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={slug}
                    onChange={(e) => setSlug(slugify(e.target.value))}
                    placeholder="e-waste-recycling"
                    className={`${INPUT_CLS} font-mono`}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Navigation Label</span>
                  <input
                    type="text"
                    maxLength={50}
                    value={navLabel}
                    onChange={(e) => setNavLabel(e.target.value)}
                    className={INPUT_CLS}
                  />
                </label>
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Category</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PageCategory)}
                    className={INPUT_CLS}
                  >
                    <option value="service">Service Sub-Page</option>
                    <option value="custom">Custom Page</option>
                    <option value="core">Core Page</option>
                  </select>
                </label>
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Display Order</span>
                  <input
                    type="number"
                    value={order}
                    onChange={(e) => setOrder(Number(e.target.value))}
                    className={`${INPUT_CLS} tabular-nums`}
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-6 py-2 px-4 bg-[#FAF5F0] rounded-2xl border border-[#EFE6DD] text-xs text-[#2C1F1A]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="accent-[#A96F47]"
                  />
                  <span>Published</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showInServicesMenu}
                    onChange={(e) => setShowInServicesMenu(e.target.checked)}
                    className="accent-[#A96F47]"
                  />
                  <span>Show in Services Dropdown</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showInNav}
                    onChange={(e) => setShowInNav(e.target.checked)}
                    className="accent-[#A96F47]"
                  />
                  <span>Show in Top Navigation</span>
                </label>
              </div>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#5C463B] font-medium">Hero Headline *</span>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={heroHeadline}
                  onChange={(e) => setHeroHeadline(e.target.value)}
                  className={INPUT_CLS}
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#5C463B] font-medium">Hero Subtitle</span>
                <input
                  type="text"
                  maxLength={260}
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  className={INPUT_CLS}
                />
              </label>

              <div className="space-y-2">
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Hero Image URL</span>
                  <input
                    type="text"
                    maxLength={600}
                    value={heroImage}
                    onChange={(e) => setHeroImage(e.target.value)}
                    placeholder="/src/assets/images/..."
                    className={INPUT_CLS}
                  />
                </label>
                {availablePhotos.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {availablePhotos.slice(0, 8).map((url, idx) => (
                      <button
                        key={`${url}-${idx}`}
                        type="button"
                        onClick={() => setHeroImage(url)}
                        className={`w-16 h-11 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                          heroImage === url
                            ? 'border-[#A96F47] ring-2 ring-[#ECCEB8]'
                            : 'border-[#E6DBD0] hover:border-[#C29774]'
                        }`}
                        title="Use this photo"
                      >
                        <img
                          src={url}
                          alt={`Option ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#5C463B] font-medium">
                  Page Body Content (separate paragraphs with blank lines)
                </span>
                <textarea
                  rows={6}
                  maxLength={12000}
                  value={bodyContent}
                  onChange={(e) => setBodyContent(e.target.value)}
                  className={`${INPUT_CLS} leading-relaxed resize-y`}
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#5C463B] font-medium">
                  Key Highlights (one per line, up to 10)
                </span>
                <textarea
                  rows={4}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className={`${INPUT_CLS} resize-y`}
                />
              </label>
            </>
          ) : tab === 'arabic' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF5F0] border border-[#E6DBD0] rounded-2xl p-4">
                <div className="space-y-0.5 max-w-lg">
                  <div className="text-sm font-semibold text-[#2C1F1A]">
                    Automatic English → Arabic Conversion
                  </div>
                  <p className="text-xs text-[#6E594D]">
                    Even if you leave these empty, switching the website to العربية auto-translates English pages. Click below to generate and save permanent Arabic text now.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={translating}
                  onClick={() => void handleAutoTranslate()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#2C1F1A] text-white rounded-full hover:bg-[#413028] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {translating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Languages className="w-3.5 h-3.5" />
                  )}
                  <span>{translating ? 'Translating...' : 'Auto-Translate from English'}</span>
                </button>
              </div>

              {translateNote && (
                <div className="text-xs text-[#8B5734] bg-[#ECCEB8]/35 border border-[#C29774]/40 rounded-xl px-3.5 py-2">
                  {translateNote}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" dir="rtl">
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">عنوان الصفحة (Arabic Title)</span>
                  <input
                    type="text"
                    maxLength={140}
                    value={titleAr}
                    onChange={(e) => setTitleAr(e.target.value)}
                    placeholder="مثال: تدوير النفايات الإلكترونية"
                    className={INPUT_CLS}
                  />
                </label>
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">اسم القائمة (Navigation Label AR)</span>
                  <input
                    type="text"
                    maxLength={60}
                    value={navLabelAr}
                    onChange={(e) => setNavLabelAr(e.target.value)}
                    placeholder="مثال: النفايات الإلكترونية"
                    className={INPUT_CLS}
                  />
                </label>
              </div>

              <label className="block space-y-1.5 text-xs" dir="rtl">
                <span className="text-[#5C463B] font-medium">العنوان الرئيسي (Hero Headline AR)</span>
                <input
                  type="text"
                  maxLength={200}
                  value={heroHeadlineAr}
                  onChange={(e) => setHeroHeadlineAr(e.target.value)}
                  className={INPUT_CLS}
                />
              </label>

              <label className="block space-y-1.5 text-xs" dir="rtl">
                <span className="text-[#5C463B] font-medium">العنوان الفرعي (Hero Subtitle AR)</span>
                <input
                  type="text"
                  maxLength={320}
                  value={heroSubtitleAr}
                  onChange={(e) => setHeroSubtitleAr(e.target.value)}
                  className={INPUT_CLS}
                />
              </label>

              <label className="block space-y-1.5 text-xs" dir="rtl">
                <span className="text-[#5C463B] font-medium">محتوى الصفحة بالعربية (Body Content AR)</span>
                <textarea
                  rows={5}
                  maxLength={12000}
                  value={bodyContentAr}
                  onChange={(e) => setBodyContentAr(e.target.value)}
                  className={`${INPUT_CLS} leading-relaxed resize-y`}
                />
              </label>

              <label className="block space-y-1.5 text-xs" dir="rtl">
                <span className="text-[#5C463B] font-medium">النقاط الرئيسية (سطر لكل نقطة)</span>
                <textarea
                  rows={4}
                  value={highlightsArText}
                  onChange={(e) => setHighlightsArText(e.target.value)}
                  className={`${INPUT_CLS} resize-y`}
                />
              </label>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Live Google Search Snippet Preview */}
              <div className="bg-[#FAF5F0] text-neutral-900 p-5 rounded-2xl space-y-1 border border-[#E6DBD0]">
                <div className="text-[11px] text-[#8B5734] font-semibold uppercase tracking-wider mb-1">
                  Search Snippet Preview
                </div>
                <div className="text-xs text-emerald-800 truncate">{previewUrl}</div>
                <div className="text-lg text-[#1a0dab] font-medium leading-snug line-clamp-1">
                  {previewTitle}
                </div>
                <div className="text-xs text-neutral-700 leading-relaxed line-clamp-2">
                  {previewDesc}
                </div>
              </div>

              <label className="block space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#5C463B] font-medium">SEO Meta Title (ideal: 30–60 chars)</span>
                  <span className="font-mono text-[#8A7568] tabular-nums">
                    {seoTitle.length} / 120
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={120}
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="AL RABEH METAL SCRAP TR – Service Name"
                  className={INPUT_CLS}
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#5C463B] font-medium">SEO Meta Description (ideal: 120–160 chars)</span>
                  <span className="font-mono text-[#8A7568] tabular-nums">
                    {seoDescription.length} / 320
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={320}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Concise summary for Google search snippets..."
                  className={`${INPUT_CLS} resize-y`}
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#5C463B] font-medium">Meta Keywords (comma separated)</span>
                <input
                  type="text"
                  maxLength={300}
                  value={seoKeywords}
                  onChange={(e) => setSeoKeywords(e.target.value)}
                  placeholder="copper scrap Sharjah, Industrial Area 10, Al Rabeh"
                  className={INPUT_CLS}
                />
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Robots Directive</span>
                  <select
                    value={seoRobots}
                    onChange={(e) => setSeoRobots(e.target.value as RobotsDirective)}
                    className={INPUT_CLS}
                  >
                    <option value="index, follow">index, follow</option>
                    <option value="noindex, follow">noindex, follow</option>
                    <option value="index, nofollow">index, nofollow</option>
                    <option value="noindex, nofollow">noindex, nofollow</option>
                  </select>
                </label>

                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Schema.org Type</span>
                  <select
                    value={seoSchemaType}
                    onChange={(e) => setSeoSchemaType(e.target.value as SchemaType)}
                    className={INPUT_CLS}
                  >
                    <option value="WebPage">WebPage</option>
                    <option value="Service">Service</option>
                    <option value="AboutPage">AboutPage</option>
                    <option value="ContactPage">ContactPage</option>
                    <option value="FAQPage">FAQPage</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">OpenGraph Image URL</span>
                  <input
                    type="text"
                    maxLength={600}
                    value={seoOgImage}
                    onChange={(e) => setSeoOgImage(e.target.value)}
                    placeholder="Defaults to Hero Image"
                    className={INPUT_CLS}
                  />
                </label>

                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Canonical URL (optional)</span>
                  <input
                    type="text"
                    maxLength={300}
                    value={seoCanonical}
                    onChange={(e) => setSeoCanonical(e.target.value)}
                    placeholder="Leave blank for automatic URL"
                    className={INPUT_CLS}
                  />
                </label>
              </div>
            </div>
          )}

          {error && (
            <div className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
              {error}
            </div>
          )}

          <div className="pt-4 border-t border-[#EFE6DD] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-sm text-[#6E594D] hover:text-[#2C1F1A] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 text-sm font-medium bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] disabled:opacity-50 cursor-pointer transition-colors"
            >
              {saving ? 'Saving...' : isNew ? 'Create Page' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
