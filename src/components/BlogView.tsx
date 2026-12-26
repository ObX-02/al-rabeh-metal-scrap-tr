import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ASSETS } from '../data/defaultData';
import { getLocalizedBlogPost } from '../lib/autoTranslate';
import { useLanguage } from '../lib/i18n';
import { handleRouteAnchorClick, viewToPath } from '../lib/routes';
import type { BlogPost, RouteView } from '../types';
import { SafeImage } from './SafeImage';

interface BlogViewProps {
  posts: BlogPost[];
  activeSlug?: string;
  onNavigate: (view: RouteView) => void;
  onOpenQuote: (subject?: string) => void;
}

export function BlogView({ posts, activeSlug, onNavigate, onOpenQuote }: BlogViewProps) {
  const { lang, t } = useLanguage();
  const publishedPosts = posts
    .filter((p) => p.published)
    .map((p) => getLocalizedBlogPost(p, lang));

  const activePost = activeSlug
    ? publishedPosts.find((p) => p.slug === activeSlug)
    : undefined;

  if (activePost) {
    const paragraphs = activePost.content
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    return (
      <div className="min-h-screen bg-[#FAF5F0] pt-20 md:pt-24">
        <section className="max-w-4xl mx-auto px-6 md:px-10 pt-6 animate-fade-up">
          <div className="relative h-[360px] rounded-[28px] overflow-hidden border-4 border-white shadow-xl flex items-end bg-[#2C1F1A]">
            <SafeImage
              src={activePost.image || ASSETS.copper}
              fallbackSrc={ASSETS.copper}
              alt={activePost.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 warm-scrim" />
            <div className="relative z-10 p-8 md:p-10 text-white">
              <a
                href={viewToPath({ kind: 'blog' })}
                onClick={(e) => handleRouteAnchorClick(e, { kind: 'blog' }, onNavigate)}
                className="inline-flex items-center gap-2 text-xs text-white/85 hover:text-white mb-4"
              >
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                <span>{t('Back to Blog', 'العودة إلى المدونة')}</span>
              </a>
              <p className="text-xs text-[#ECCEB8]">
                {activePost.category} · {activePost.publishedDate}
              </p>
              <h1 className="mt-2 text-2xl md:text-4xl font-display font-extrabold leading-tight">
                {activePost.title}
              </h1>
            </div>
          </div>
        </section>

        <article className="max-w-3xl mx-auto px-6 md:px-10 py-12">
          <div className="bg-white border border-[#E6DBD0] rounded-3xl p-8 md:p-10 space-y-6 text-[#57453B] text-base leading-[1.85]">
            {paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
            <div className="pt-6 border-t border-[#EFE6DD]">
              <button
                type="button"
                onClick={() => onOpenQuote(activePost.title)}
                className="px-6 py-2.5 text-sm font-semibold bg-[#A96F47] hover:bg-[#8B5734] text-white rounded-full transition-colors cursor-pointer"
              >
                {t('Request Scrap Valuation', 'اطلب تقييم الخردة')}
              </button>
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF5F0] pt-24 md:pt-28 pb-20">
      <section className="max-w-[1380px] mx-auto px-6 md:px-10 mb-12 text-center animate-fade-up">
        <p className="text-xs font-semibold text-[#8B5734]">
          {t('Insights & Recycling Guides', 'أدلة ومقالات إعادة التدوير')}
        </p>
        <h1 className="mt-2 text-3xl md:text-5xl font-display font-extrabold text-[#2C1F1A] tracking-tight">
          {t('Market ', 'مدونة ')}
          <span className="text-[#A96F47]">{t('Blog', 'السوق')}</span>
        </h1>
      </section>

      <section className="max-w-[1380px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {publishedPosts.map((post) => {
            const view: RouteView = { kind: 'blog-post', slug: post.slug };
            return (
              <a
                key={post.id}
                href={viewToPath(view)}
                onClick={(e) => handleRouteAnchorClick(e, view, onNavigate)}
                className="group bg-white border border-[#E6DBD0] rounded-3xl overflow-hidden flex flex-col shadow-[0_10px_28px_rgba(44,31,26,0.05)] hover:-translate-y-1 transition-all"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#F3EAE1]">
                  <SafeImage
                    src={post.image || ASSETS.heroYard}
                    fallbackSrc={ASSETS.heroYard}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                  <div>
                    <div className="text-xs text-[#8B5734] font-semibold">
                      {post.category} · {post.publishedDate}
                    </div>
                    <h2 className="mt-2 text-lg font-display font-bold text-[#2C1F1A] leading-snug">
                      {post.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#6E594D] leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2C1F1A] group-hover:text-[#A96F47]">
                    <span>{t('Read Article', 'اقرأ المقال')}</span>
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
