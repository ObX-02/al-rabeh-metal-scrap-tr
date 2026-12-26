import { useCallback, useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { AdminDashboard } from './components/AdminDashboard';
import { BlogView } from './components/BlogView';
import { ContactView } from './components/ContactView';
import { DynamicPageView } from './components/DynamicPageView';
import { FloatingQuickActions } from './components/FloatingQuickActions';
import { Footer } from './components/Footer';
import { GoogleBusinessFetcher } from './components/GoogleBusinessFetcher';
import { Header } from './components/Header';
import { LocationMapSection } from './components/LocationMapSection';
import { QuoteModal } from './components/QuoteModal';
import { SearchModal } from './components/SearchModal';
import { ServicesIndexView } from './components/ServicesIndexView';
import { ShowcaseSection } from './components/ShowcaseSection';
import { WoodlandHero } from './components/WoodlandHero';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_CATALOG_ITEMS,
  DEFAULT_PAGES,
  DEFAULT_SITE_SETTINGS,
} from './data/defaultData';
import { ADMIN_EMAILS, auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { useLanguage } from './lib/i18n';
import { parseCurrentRoute, viewToPath } from './lib/routes';
import { applyDocumentSeo } from './lib/seo';
import type {
  BlogPost,
  CatalogItem,
  CmsPage,
  GoogleBusinessProfile,
  RouteView,
  SiteSettings,
} from './types';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

export default function App() {
  const { t, isRtl } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [pages, setPages] = useState<CmsPage[]>(DEFAULT_PAGES);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(DEFAULT_CATALOG_ITEMS);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(DEFAULT_BLOG_POSTS);

  const [googleProfile, setGoogleProfile] = useState<GoogleBusinessProfile | null>(null);
  const [mapsRefreshToken, setMapsRefreshToken] = useState(0);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const [route, setRoute] = useState<RouteView>(() => parseCurrentRoute());
  const [searchOpen, setSearchOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteMaterial, setQuoteMaterial] = useState<string | undefined>(undefined);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
  }, []);

  useEffect(() => {
    const onLocationChange = () => setRoute(parseCurrentRoute());
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onLocationChange);
    return () => {
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onLocationChange);
    };
  }, []);

  const isAdmin =
    Boolean(user) &&
    user?.emailVerified === true &&
    ADMIN_EMAILS.includes((user?.email || '').toLowerCase());

  const loadFirestoreContent = useCallback(async () => {
    try {
      const settingsSnap = await getDoc(doc(db, 'siteSettings', 'main'));
      if (settingsSnap.exists()) {
        setSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...(settingsSnap.data() as Partial<SiteSettings>),
        });
      }
    } catch {
      // Keep default site settings when document is not yet seeded or unreadable
    }

    try {
      const pagesQuery = isAdmin
        ? query(collection(db, 'pages'), limit(50))
        : query(collection(db, 'pages'), where('published', '==', true), limit(50));
      const snap = await getDocs(pagesQuery);
      const mergedPages = new Map<string, CmsPage>();
      for (const dp of DEFAULT_PAGES) {
        mergedPages.set(dp.id, dp);
      }
      if (!snap.empty) {
        for (const d of snap.docs) {
          const remote = { id: d.id, ...(d.data() as Omit<CmsPage, 'id'>) };
          mergedPages.set(d.id, remote);
        }
      }
      // If a default page was explicitly set published=false by admin in Firestore, hide it for visitors
      const finalPages = Array.from(mergedPages.values())
        .filter((p) => isAdmin || p.published)
        .sort((a, b) => a.order - b.order);
      setPages(finalPages);
    } catch {
      setPages(DEFAULT_PAGES);
    }

    try {
      const catalogQuery = isAdmin
        ? query(collection(db, 'catalogItems'), limit(50))
        : query(collection(db, 'catalogItems'), where('published', '==', true), limit(50));
      const snap = await getDocs(catalogQuery);
      const mergedCatalog = new Map<string, CatalogItem>();
      for (const dc of DEFAULT_CATALOG_ITEMS) {
        mergedCatalog.set(dc.id, dc);
      }
      if (!snap.empty) {
        for (const d of snap.docs) {
          mergedCatalog.set(d.id, { id: d.id, ...(d.data() as Omit<CatalogItem, 'id'>) });
        }
      }
      setCatalogItems(
        Array.from(mergedCatalog.values())
          .filter((item) => isAdmin || item.published)
          .sort((a, b) => a.order - b.order),
      );
    } catch {
      setCatalogItems(DEFAULT_CATALOG_ITEMS);
    }

    try {
      const blogQuery = isAdmin
        ? query(collection(db, 'blogPosts'), limit(50))
        : query(collection(db, 'blogPosts'), where('published', '==', true), limit(50));
      const snap = await getDocs(blogQuery);
      const mergedBlog = new Map<string, BlogPost>();
      for (const dbp of DEFAULT_BLOG_POSTS) {
        mergedBlog.set(dbp.id, dbp);
      }
      if (!snap.empty) {
        for (const d of snap.docs) {
          mergedBlog.set(d.id, { id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) });
        }
      }
      setBlogPosts(Array.from(mergedBlog.values()).filter((b) => isAdmin || b.published));
    } catch {
      setBlogPosts(DEFAULT_BLOG_POSTS);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady) return;
    void loadFirestoreContent();
  }, [authReady, loadFirestoreContent]);

  // Dynamic SEO Head synchronization per route
  useEffect(() => {
    if (route.kind === 'home') {
      applyDocumentSeo(
        {
          title: settings.defaultMetaTitle,
          description: settings.defaultMetaDescription,
          keywords: settings.defaultKeywords,
          ogImage: settings.defaultOgImage,
        },
        settings,
      );
    } else if (route.kind === 'services') {
      applyDocumentSeo(
        {
          title: `Services – ${settings.businessName}`,
          description: `Explore metal scrap trading services at ${settings.businessName} in Industrial Area 10, Sharjah: copper, aluminum, steel, brass, cables, and factory clearance.`,
          schemaType: 'Service',
        },
        settings,
      );
    } else if (route.kind === 'materials') {
      applyDocumentSeo(
        {
          title: `Materials Catalog – ${settings.businessName}`,
          description:
            'Filterable catalog of ferrous, non-ferrous, and industrial scrap grades bought daily in Sharjah.',
        },
        settings,
      );
    } else if (route.kind === 'contact') {
      applyDocumentSeo(
        {
          title: `Contact – ${settings.businessName}`,
          description: `Contact ${settings.businessName} at ${settings.address}. Email ${settings.email} or request a scrap pickup quote.`,
          schemaType: 'ContactPage',
        },
        settings,
      );
    } else if (route.kind === 'blog') {
      applyDocumentSeo(
        {
          title: `Blog & Guides – ${settings.businessName}`,
          description:
            'Scrap sorting tips, alloy valuation insights, and factory clearance guides for Sharjah & UAE businesses.',
        },
        settings,
      );
    } else if (route.kind === 'blog-post') {
      const post = blogPosts.find((b) => b.slug === route.slug);
      if (post) {
        applyDocumentSeo(
          {
            title: post.seoTitle || `${post.title} – ${settings.businessName}`,
            description: post.seoDescription || post.excerpt,
            ogImage: post.image,
          },
          settings,
        );
      }
    } else if (route.kind === 'page') {
      const p = pages.find((pg) => pg.slug === route.slug);
      if (p) {
        applyDocumentSeo(
          {
            title: p.seoTitle || `${p.title} – ${settings.businessName}`,
            description: p.seoDescription || p.heroSubtitle || settings.defaultMetaDescription,
            keywords: p.seoKeywords,
            ogImage: p.seoOgImage || p.heroImage,
            canonical: p.seoCanonical,
            robots: p.seoRobots,
            schemaType: p.seoSchemaType,
          },
          settings,
        );
      }
    } else if (route.kind === 'admin') {
      applyDocumentSeo(
        {
          title: `Admin Dashboard – ${settings.businessName}`,
          description: 'Manage pages, services, SEO settings, and inquiries.',
          robots: 'noindex, nofollow',
        },
        settings,
      );
    }
  }, [route, settings, pages, blogPosts]);

  const navigate = useCallback(
    (view: RouteView) => {
      setRoute(view);
      const nextPath = viewToPath(view, pages);
      if (window.location.pathname !== nextPath || window.location.hash) {
        window.history.pushState({}, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pages],
  );

  const handleSubmitInquiry = useCallback(
    async (data: {
      name: string;
      email: string;
      phone: string;
      material: string;
      quantity: string;
      message: string;
      images?: string[];
    }) => {
      const newRef = doc(collection(db, 'inquiries'));
      try {
        const payload: Record<string, unknown> = {
          name: data.name.slice(0, 100),
          email: data.email.slice(0, 120),
          phone: data.phone.slice(0, 40),
          material: data.material.slice(0, 80),
          quantity: data.quantity.slice(0, 60),
          message: data.message.slice(0, 2000),
          status: 'New',
          createdAt: serverTimestamp(),
        };
        if (data.images && data.images.length > 0) {
          payload.images = data.images.slice(0, 4);
        }
        await setDoc(newRef, payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `inquiries/${newRef.id}`);
      }
    },
    [],
  );

  const openQuote = (mat?: string) => {
    const formEl = document.getElementById('quote-form');
    if (formEl && !mat) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!mat) {
      setRoute({ kind: 'home' });
      window.history.pushState({}, '', '/');
      window.setTimeout(() => {
        const homeForm = document.getElementById('quote-form');
        if (homeForm) {
          homeForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          setQuoteOpen(true);
        }
      }, 150);
      return;
    }
    setQuoteMaterial(mat);
    setQuoteOpen(true);
  };

  const activePage =
    route.kind === 'page'
      ? pages.find((p) => p.slug === route.slug && (p.published || isAdmin))
      : undefined;

  const content = (
    <>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {Boolean(MAPS_API_KEY) && (
        <GoogleBusinessFetcher
          queryText="AL RABEH METAL SCRAP TR Industrial Area 10 Sharjah United Arab Emirates"
          onLoaded={setGoogleProfile}
          refreshToken={mapsRefreshToken}
        />
      )}

      {route.kind === 'admin' ? (
        <AdminDashboard
          user={user}
          authReady={authReady}
          settings={settings}
          pages={pages}
          catalogItems={catalogItems}
          blogPosts={blogPosts}
          googleProfile={googleProfile}
          onSyncGoogle={() => setMapsRefreshToken((n) => n + 1)}
          onRefreshData={loadFirestoreContent}
          onNavigate={navigate}
        />
      ) : (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="min-h-screen flex flex-col bg-[#FAF5F0] text-[#2C1F1A] overflow-x-clip"
        >
          <Header
            settings={settings}
            pages={pages}
            route={route}
            onNavigate={navigate}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenQuote={() => openQuote()}
          />

          <main className="flex-1">
            {route.kind === 'home' && (
              <>
                <WoodlandHero
                  settings={settings}
                  pages={pages}
                  googleProfile={googleProfile}
                  onNavigate={navigate}
                  onOpenQuote={() => openQuote()}
                  onSubmitInquiry={handleSubmitInquiry}
                />
                <ShowcaseSection
                  settings={settings}
                  items={catalogItems}
                  pages={pages}
                  googleProfile={googleProfile}
                  onRequestQuoteForMaterial={(mat) => openQuote(mat)}
                  onNavigate={navigate}
                />
                <LocationMapSection
                  settings={settings}
                  googleProfile={googleProfile}
                  hasMapsKey={Boolean(MAPS_API_KEY)}
                />
              </>
            )}

            {route.kind === 'services' && (
              <ServicesIndexView
                pages={pages}
                googleProfile={googleProfile}
                onNavigate={navigate}
              />
            )}

            {route.kind === 'materials' && (
              <div className="pt-28 md:pt-32">
                <div className="max-w-[1380px] mx-auto px-6 md:px-10 pb-2 space-y-2">
                  <div className="text-xs font-medium uppercase tracking-[0.14em] text-[#A96F47]">
                    {t('Scrap Materials Catalog', 'كتالوج مواد الخردة')}
                  </div>
                  <h1 className="text-3xl md:text-5xl font-display font-bold text-[#2C1F1A] tracking-tight">
                    {t('Metals & Grades We Trade', 'المعادن والأنواع التي نتاجر بها')}
                  </h1>
                  <p className="text-sm md:text-base text-[#6E594D] max-w-2xl">
                    {t(
                      'Browse our ferrous, non-ferrous, and industrial scrap grades bought daily at Industrial Area 10, Sharjah.',
                      'تصفح أنواع الخردة الحديدية وغير الحديدية والصناعية التي نشتريها يومياً في المنطقة الصناعية 10 بالشارقة.',
                    )}
                  </p>
                </div>
                <ShowcaseSection
                  settings={settings}
                  items={catalogItems}
                  pages={pages}
                  googleProfile={googleProfile}
                  onRequestQuoteForMaterial={(mat) => openQuote(mat)}
                  onNavigate={navigate}
                  showBanner={false}
                />
              </div>
            )}

            {route.kind === 'blog' && (
              <BlogView
                posts={blogPosts}
                onNavigate={navigate}
                onOpenQuote={openQuote}
              />
            )}

            {route.kind === 'blog-post' && (
              <BlogView
                posts={blogPosts}
                activeSlug={route.slug}
                onNavigate={navigate}
                onOpenQuote={openQuote}
              />
            )}

            {route.kind === 'contact' && (
              <ContactView
                settings={settings}
                googleProfile={googleProfile}
                hasMapsKey={Boolean(MAPS_API_KEY)}
                onSubmitInquiry={handleSubmitInquiry}
              />
            )}

            {route.kind === 'page' && activePage && (
              <DynamicPageView
                page={activePage}
                allPages={pages}
                googleProfile={googleProfile}
                onNavigate={navigate}
                onOpenQuote={openQuote}
                onSubmitInquiry={handleSubmitInquiry}
              />
            )}

            {route.kind === 'page' && !activePage && (
              <section className="min-h-[65vh] pt-36 pb-20 px-6 text-center space-y-5">
                <h1 className="text-3xl font-display font-bold text-[#2C1F1A]">
                  {t('Page Not Found', 'الصفحة غير موجودة')}
                </h1>
                <p className="text-sm text-[#6E594D]">
                  {t(
                    'The requested page does not exist or is currently unpublished.',
                    'الصفحة المطلوبة غير موجودة أو غير منشورة حالياً.',
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ kind: 'home' })}
                  className="px-6 py-2.5 text-sm font-medium bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] transition-colors cursor-pointer"
                >
                  {t('Return Home', 'العودة للرئيسية')}
                </button>
              </section>
            )}
          </main>

          <Footer
            settings={settings}
            pages={pages}
            googleProfile={googleProfile}
            onNavigate={navigate}
            onOpenQuote={() => openQuote()}
          />

          <SearchModal
            open={searchOpen}
            pages={pages}
            items={catalogItems}
            posts={blogPosts}
            onClose={() => setSearchOpen(false)}
            onNavigate={navigate}
          />

          <QuoteModal
            open={quoteOpen}
            initialMaterial={quoteMaterial}
            businessName={googleProfile?.displayName || settings.businessName}
            onClose={() => setQuoteOpen(false)}
            onSubmitInquiry={handleSubmitInquiry}
          />

          <FloatingQuickActions settings={settings} googleProfile={googleProfile} />
        </div>
      )}
    </>
  );

  if (MAPS_API_KEY) {
    return (
      <APIProvider apiKey={MAPS_API_KEY} language="en" region="AE">
        {content}
      </APIProvider>
    );
  }

  return content;
}
