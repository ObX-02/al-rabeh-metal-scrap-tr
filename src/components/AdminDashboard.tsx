import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  EmailAuthProvider,
  linkWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  Globe,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Layers,
  LogOut,
  Pencil,
  RefreshCw,
  SearchCheck,
  Settings,
  Trash2,
} from 'lucide-react';
import {
  ADMIN_EMAILS,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  ASSETS,
  DEFAULT_PAGES,
} from '../data/defaultData';
import { isServiceMenuPage } from '../lib/routes';
import { slugify } from '../lib/seo';
import type {
  BlogPost,
  CatalogCategory,
  CatalogItem,
  CmsPage,
  GoogleBusinessProfile,
  Inquiry,
  InquiryStatus,
  RobotsDirective,
  RouteView,
  SchemaType,
  SiteSettings,
} from '../types';
import { BrandLogo } from './BrandLogo';
import { PageEditorModal } from './admin/PageEditorModal';

type AdminTab =
  | 'overview'
  | 'pages'
  | 'seo'
  | 'catalog'
  | 'blog'
  | 'settings'
  | 'inquiries';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  settings: SiteSettings;
  pages: CmsPage[];
  catalogItems: CatalogItem[];
  blogPosts: BlogPost[];
  googleProfile: GoogleBusinessProfile | null;
  onSyncGoogle: () => void;
  onRefreshData: () => Promise<void>;
  onNavigate: (view: RouteView) => void;
}

const INPUT_CLS =
  'w-full bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2 text-sm text-[#2C1F1A] placeholder:text-[#9A8577] focus:outline-none focus:border-[#A96F47] focus:bg-white transition-colors';

export function AdminDashboard({
  user,
  authReady,
  settings,
  pages,
  catalogItems,
  blogPosts,
  googleProfile,
  onSyncGoogle,
  onRefreshData,
  onNavigate,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [authError, setAuthError] = useState('');
  const [notice, setNotice] = useState('');

  // Username/password Firebase login form state (no hardcoded password in client bundle)
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signingInCreds, setSigningInCreds] = useState(false);

  // In-dashboard password setup/update state
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState('');

  const [editingPage, setEditingPage] = useState<CmsPage | null>(null);
  const [pageModalTab, setPageModalTab] = useState<'content' | 'arabic' | 'seo'>('content');
  const [pageModalOpen, setPageModalOpen] = useState(false);

  const openPageModal = (
    page: CmsPage | null,
    initialTab: 'content' | 'arabic' | 'seo' = 'content',
  ) => {
    setEditingPage(page);
    setPageModalTab(initialTab);
    setPageModalOpen(true);
  };

  const defaultPageIds = useMemo(() => new Set(DEFAULT_PAGES.map((p) => p.id)), []);

  // Top page selector state for SEO Manager ('__home__' or a CmsPage.id)
  const [selectedSeoId, setSelectedSeoId] = useState<string>('__home__');
  const [pageSeoTitle, setPageSeoTitle] = useState('');
  const [pageSeoDesc, setPageSeoDesc] = useState('');
  const [pageSeoKeywords, setPageSeoKeywords] = useState('');
  const [pageSeoCanonical, setPageSeoCanonical] = useState('');
  const [pageSeoOgImage, setPageSeoOgImage] = useState('');
  const [pageSeoRobots, setPageSeoRobots] = useState<RobotsDirective>('index, follow');
  const [pageSeoSchema, setPageSeoSchema] = useState<SchemaType>('WebPage');
  const [savingPageSeo, setSavingPageSeo] = useState(false);

  useEffect(() => {
    if (selectedSeoId === '__home__') return;
    const target = pages.find((p) => p.id === selectedSeoId);
    if (target) {
      setPageSeoTitle(target.seoTitle || '');
      setPageSeoDesc(target.seoDescription || '');
      setPageSeoKeywords(target.seoKeywords || '');
      setPageSeoCanonical(target.seoCanonical || '');
      setPageSeoOgImage(target.seoOgImage || '');
      setPageSeoRobots(target.seoRobots || 'index, follow');
      setPageSeoSchema(target.seoSchemaType || 'WebPage');
    }
  }, [selectedSeoId, pages]);

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [inquiriesLoaded, setInquiriesLoaded] = useState(false);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Catalog quick editor state
  const [catalogModal, setCatalogModal] = useState<CatalogItem | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);

  // Blog quick editor state
  const [blogModal, setBlogModal] = useState<BlogPost | null>(null);
  const [blogOpen, setBlogOpen] = useState(false);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const isAuthorizedAdmin =
    Boolean(user) &&
    user?.emailVerified === true &&
    ADMIN_EMAILS.includes((user.email || '').toLowerCase());

  const availablePhotos = useMemo(() => {
    const gbp = (googleProfile?.photos || []).map((p) => p.url);
    const saved = settings.syncedPhotos || [];
    const base = Object.values(ASSETS);
    return Array.from(new Set([...gbp, ...saved, ...base]));
  }, [googleProfile, settings.syncedPhotos]);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3500);
  };

  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin || tab !== 'inquiries' || inquiriesLoaded) return;
    (async () => {
      try {
        const q = query(
          collection(db, 'inquiries'),
          orderBy('createdAt', 'desc'),
          limit(50),
        );
        const snap = await getDocs(q);
        setInquiries(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Inquiry, 'id'>) })),
        );
        setInquiriesLoaded(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'inquiries');
      }
    })();
  }, [authReady, isAuthorizedAdmin, tab, inquiriesLoaded]);

  const resolveAdminEmails = (rawInput: string): string[] => {
    const cleaned = rawInput.trim().toLowerCase().replace(/\s+/g, ' ');
    if (cleaned === 'bharay gull' || cleaned === 'bharaygull' || cleaned === 'bharay') {
      return ['ruqiyaismail70@gmail.com', 'hussainshahid8645@gmail.com'];
    }
    if (
      cleaned === 'hussain shahid' ||
      cleaned === 'hussainshahid' ||
      cleaned === 'hussain' ||
      cleaned === 'shahid hussain' ||
      cleaned === 'shahidhussain' ||
      cleaned === 'shahid'
    ) {
      return ['hussainshahid8645@gmail.com', 'ruqiyaismail70@gmail.com'];
    }
    if (cleaned.includes('@')) {
      return [cleaned];
    }
    return [];
  };

  const handlePasswordSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const candidates = resolveAdminEmails(loginUsername);
    if (candidates.length === 0 || !loginPassword) {
      setAuthError(
        'Enter username "Bharay Gull", "Hussain Shahid", or your authorized email (ruqiyaismail70@gmail.com / hussainshahid8645@gmail.com) and password.',
      );
      return;
    }
    setSigningInCreds(true);
    try {
      let signedIn = false;
      let lastErr: unknown = null;
      for (const candidateEmail of candidates) {
        try {
          await signInWithEmailAndPassword(auth, candidateEmail, loginPassword);
          signedIn = true;
          break;
        } catch (err) {
          lastErr = err;
        }
      }
      if (!signedIn) {
        throw lastErr;
      }
      setLoginPassword('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (
        msg.includes('invalid-credential') ||
        msg.includes('user-not-found') ||
        msg.includes('wrong-password') ||
        msg.includes('invalid-email')
      ) {
        setAuthError(
          'Password not set yet or incorrect. Click "Sign in with Google" below using ruqiyaismail70@gmail.com or hussainshahid8645@gmail.com, then set your password in Business Profile → Admin Username & Password Login.',
        );
      } else {
        setAuthError(msg || 'Unable to sign in with username and password.');
      }
    } finally {
      setSigningInCreds(false);
    }
  };

  const handleSetOrUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordStatus('');
    if (!user || !user.email) return;
    if (newAdminPassword.length < 6) {
      setPasswordStatus('Password must be at least 6 characters long.');
      return;
    }
    if (newAdminPassword !== confirmAdminPassword) {
      setPasswordStatus('Passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      const hasPasswordProvider = user.providerData.some((p) => p.providerId === 'password');
      if (hasPasswordProvider) {
        await updatePassword(user, newAdminPassword);
      } else {
        const cred = EmailAuthProvider.credential(user.email, newAdminPassword);
        await linkWithCredential(user, cred);
      }
      setNewAdminPassword('');
      setConfirmAdminPassword('');
      setPasswordStatus(
        'Admin password saved. You can now sign in with username "Bharay Gull" or your admin email and password.',
      );
      showToast('Admin password updated successfully.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update password.';
      if (msg.includes('requires-recent-login')) {
        setPasswordStatus('For security, please sign out, sign in with Google again, and then update your password.');
      } else {
        setPasswordStatus(msg);
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    }
  };

  const handleApplyGoogleProfile = async () => {
    if (!googleProfile) {
      onSyncGoogle();
      return;
    }
    const updated: SiteSettings = {
      ...settingsForm,
      businessName: googleProfile.displayName || settingsForm.businessName,
      phone:
        googleProfile.internationalPhoneNumber ||
        googleProfile.nationalPhoneNumber ||
        settingsForm.phone,
      address: googleProfile.formattedAddress || settingsForm.address,
      mapsUrl: googleProfile.googleMapsURI || settingsForm.mapsUrl,
      placeId: googleProfile.placeId || settingsForm.placeId,
      lat: googleProfile.location?.lat ?? settingsForm.lat,
      lng: googleProfile.location?.lng ?? settingsForm.lng,
      workingHours: googleProfile.weekdayDescriptions?.join(' | ') || settingsForm.workingHours,
      syncedPhotos: googleProfile.photos.slice(0, 10).map((p) => p.url),
    };
    setSettingsForm(updated);
    await saveSiteSettings(updated);
  };

  const saveSiteSettings = async (data: SiteSettings) => {
    setSavingSettings(true);
    try {
      const payload = {
        businessName: data.businessName.trim().slice(0, 120),
        brandMark: data.brandMark.trim().slice(0, 40),
        ownerName: data.ownerName.trim().slice(0, 80),
        email: data.email.trim().slice(0, 120),
        phone: (data.phone || '').trim().slice(0, 40),
        whatsapp: (data.whatsapp || '').trim().slice(0, 40),
        address: data.address.trim().slice(0, 240),
        plusCode: (data.plusCode || '').trim().slice(0, 40),
        mapsUrl: data.mapsUrl.trim().slice(0, 300),
        workingHours: (data.workingHours || '').trim().slice(0, 200),
        heroHeadline: data.heroHeadline.trim().slice(0, 140),
        heroSubline: (data.heroSubline || '').trim().slice(0, 180),
        showcaseHeadline: data.showcaseHeadline.trim().slice(0, 140),
        heroImage: (data.heroImage || '').trim().slice(0, 600),
        footerBio: (data.footerBio || '').trim().slice(0, 400),
        socialFacebook: (data.socialFacebook || '').trim().slice(0, 240),
        socialInstagram: (data.socialInstagram || '').trim().slice(0, 240),
        socialYoutube: (data.socialYoutube || '').trim().slice(0, 240),
        defaultMetaTitle: data.defaultMetaTitle.trim().slice(0, 120),
        defaultMetaDescription: data.defaultMetaDescription.trim().slice(0, 300),
        defaultKeywords: (data.defaultKeywords || '').trim().slice(0, 300),
        defaultOgImage: (data.defaultOgImage || '').trim().slice(0, 600),
        robotsTxt: (data.robotsTxt || '').slice(0, 500),
        placeId: (data.placeId || '').trim().slice(0, 160),
        lat: Number(data.lat) || 25.29978,
        lng: Number(data.lng) || 55.42222,
        syncedPhotos: (data.syncedPhotos || []).slice(0, 10),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'siteSettings', 'main'), payload);
      await onRefreshData();
      showToast('Site & SEO settings saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/main');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSavePage = async (
    pageData: Omit<CmsPage, 'createdAt' | 'updatedAt' | 'authorId'>,
    isNew: boolean,
  ) => {
    if (!user) return;
    const { id, ...rawRest } = pageData;
    const cleanEntries = Object.entries(rawRest).filter(([, v]) => v !== undefined);
    const rest = Object.fromEntries(cleanEntries);
    const docId = slugify(id || pageData.slug);
    try {
      if (isNew) {
        await setDoc(doc(db, 'pages', docId), {
          ...rest,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const existing = pages.find((p) => p.id === id);
        if (existing && existing.createdAt) {
          await updateDoc(doc(db, 'pages', id), {
            ...rest,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'pages', id), {
            ...rest,
            authorId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      await onRefreshData();
      showToast(isNew ? `Page "${pageData.title}" created.` : `Page "${pageData.title}" updated.`);
    } catch (err) {
      handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `pages/${docId}`);
    }
  };

  const handleTogglePagePublished = async (page: CmsPage) => {
    if (!user) return;
    const nextPublished = !page.published;
    try {
      if (page.createdAt) {
        await updateDoc(doc(db, 'pages', page.id), {
          published: nextPublished,
          updatedAt: serverTimestamp(),
        });
      } else {
        const cleanRest = Object.fromEntries(
          Object.entries(page).filter(
            ([k, v]) => k !== 'id' && k !== 'createdAt' && k !== 'updatedAt' && k !== 'authorId' && v !== undefined,
          ),
        );
        await setDoc(doc(db, 'pages', page.id), {
          ...cleanRest,
          published: nextPublished,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await onRefreshData();
      showToast(
        nextPublished
          ? `"${page.title}" is now Published live.`
          : `"${page.title}" moved to Draft (safely kept in Admin).`,
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `pages/${page.id}`);
    }
  };

  const handleSaveSelectedPageSeo = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedSeoId === '__home__') {
      await saveSiteSettings(settingsForm);
      return;
    }
    const target = pages.find((p) => p.id === selectedSeoId);
    if (!target) return;
    setSavingPageSeo(true);
    try {
      await handleSavePage(
        {
          ...target,
          seoTitle: pageSeoTitle.trim().slice(0, 120),
          seoDescription: pageSeoDesc.trim().slice(0, 320),
          seoKeywords: pageSeoKeywords.trim().slice(0, 300),
          seoCanonical: pageSeoCanonical.trim().slice(0, 300),
          seoOgImage: pageSeoOgImage.trim().slice(0, 600),
          seoRobots: pageSeoRobots,
          seoSchemaType: pageSeoSchema,
        },
        false,
      );
    } finally {
      setSavingPageSeo(false);
    }
  };

  const handleDeletePage = async (page: CmsPage) => {
    if (defaultPageIds.has(page.id)) {
      await handleTogglePagePublished({ ...page, published: true });
      return;
    }
    try {
      await deleteDoc(doc(db, 'pages', page.id));
      await onRefreshData();
      showToast(`Deleted "${page.title}".`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `pages/${page.id}`);
    }
  };

  const handleSaveCatalogItem = async (item: CatalogItem) => {
    const docId = slugify(item.id || item.slug || item.title);
    try {
      await setDoc(doc(db, 'catalogItems', docId), {
        slug: slugify(item.slug || item.title),
        title: item.title.trim().slice(0, 100),
        subtitle: item.subtitle.trim().slice(0, 140),
        category: item.category,
        materialType: item.materialType.trim().slice(0, 60),
        volumeRange: item.volumeRange.trim().slice(0, 40),
        gradeLevel: Math.min(5, Math.max(1, Number(item.gradeLevel) || 4)),
        priorityLevel: Math.min(3, Math.max(1, Number(item.priorityLevel) || 2)),
        gradeLabel: item.gradeLabel.trim().slice(0, 30),
        volumeLabel: item.volumeLabel.trim().slice(0, 40),
        pickupLabel: item.pickupLabel.trim().slice(0, 40),
        image: (item.image || '').trim().slice(0, 600),
        description: (item.description || '').slice(0, 4000),
        order: Number(item.order) || 1,
        published: Boolean(item.published),
        updatedAt: serverTimestamp(),
      });
      await onRefreshData();
      setCatalogOpen(false);
      showToast(`Saved material "${item.title}".`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `catalogItems/${docId}`);
    }
  };

  const handleDeleteCatalogItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'catalogItems', id));
      await onRefreshData();
      showToast('Material removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `catalogItems/${id}`);
    }
  };

  const handleSaveBlogPost = async (post: BlogPost) => {
    const docId = slugify(post.id || post.slug || post.title);
    try {
      await setDoc(doc(db, 'blogPosts', docId), {
        slug: slugify(post.slug || post.title),
        title: post.title.trim().slice(0, 140),
        excerpt: post.excerpt.trim().slice(0, 320),
        content: post.content.slice(0, 12000),
        image: (post.image || '').trim().slice(0, 600),
        category: post.category.trim().slice(0, 60),
        publishedDate: post.publishedDate.trim().slice(0, 30),
        seoTitle: (post.seoTitle || '').trim().slice(0, 120),
        seoDescription: (post.seoDescription || '').trim().slice(0, 320),
        published: Boolean(post.published),
        updatedAt: serverTimestamp(),
      });
      await onRefreshData();
      setBlogOpen(false);
      showToast(`Saved article "${post.title}".`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `blogPosts/${docId}`);
    }
  };

  const handleDeleteBlogPost = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'blogPosts', id));
      await onRefreshData();
      showToast('Article removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `blogPosts/${id}`);
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    try {
      await updateDoc(doc(db, 'inquiries', id), { status });
      setInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
      showToast(`Updated inquiry status to ${status}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'inquiries', id));
      setInquiries((prev) => prev.filter((inq) => inq.id !== id));
      showToast('Inquiry deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `inquiries/${id}`);
    }
  };

  const sitemapXml = useMemo(() => {
    const base = 'https://al-rabeh-metal-scrap-tr.vercel.app';
    const urls = [
      `${base}/`,
      `${base}/services`,
      `${base}/materials`,
      `${base}/blog`,
      `${base}/contact`,
      ...pages
        .filter((p) => p.published)
        .map((p) => `${base}/${p.category === 'service' ? 'services/' : ''}${p.slug}`),
      ...blogPosts.filter((b) => b.published).map((b) => `${base}/blog/${b.slug}`),
    ];
    const items = urls
      .map(
        (u) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>2026-12-25</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`,
      )
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`;
  }, [pages, blogPosts]);

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF5F0] text-[#2C1F1A] flex items-center justify-center">
        <p className="text-sm text-[#6E594D]">Checking admin session...</p>
      </div>
    );
  }

  if (!user || !isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF5F0] text-[#2C1F1A] warm-hero-glow flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E6DBD0] rounded-3xl p-8 space-y-6 shadow-sm">
          <div>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'home' })}
              className="inline-flex items-center gap-1.5 text-xs text-[#6E594D] hover:text-[#2C1F1A] mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </button>
            <div className="mb-5">
              <BrandLogo compact />
            </div>
            <h1 className="text-2xl font-display font-bold text-[#2C1F1A]">Admin Dashboard</h1>
            <p className="text-sm text-[#6E594D] mt-2 leading-relaxed">
              Sign in with your username and password or Google account to manage pages, Services sub-pages, SEO metadata, and inquiries.
            </p>
          </div>

          {user && !isAuthorizedAdmin && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-xs text-red-800 space-y-2">
              <p>
                Signed in as <strong>{user.email}</strong>, which is not authorized for admin access.
              </p>
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="underline hover:text-red-950 cursor-pointer"
              >
                Sign out and switch account
              </button>
            </div>
          )}

          {authError && (
            <div className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
              {authError}
            </div>
          )}

          <form onSubmit={handlePasswordSignIn} className="space-y-3.5">
            <label className="block space-y-1 text-xs">
              <span className="text-[#5C463B] font-medium">Username or Admin Email</span>
              <input
                type="text"
                required
                autoComplete="username"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Bharay Gull or admin email"
                className={INPUT_CLS}
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-[#5C463B] font-medium">Password</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your admin password"
                className={INPUT_CLS}
              />
            </label>
            <button
              type="submit"
              disabled={signingInCreds}
              className="w-full py-3 text-sm font-semibold bg-[#2C1F1A] text-white rounded-full hover:bg-[#413028] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {signingInCreds ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="flex items-center gap-3 text-[11px] text-[#8A7568]">
            <span className="flex-1 h-px bg-[#E6DBD0]" />
            <span>OR</span>
            <span className="flex-1 h-px bg-[#E6DBD0]" />
          </div>

          <button
            type="button"
            onClick={handleSignIn}
            className="w-full py-3 text-sm font-semibold bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>

          <p className="text-[11px] text-[#8A7568] leading-relaxed">
            Authorized Google accounts: <strong>ruqiyaismail70@gmail.com</strong> &amp; <strong>hussainshahid8645@gmail.com</strong>. Sign in with Google once, then set your password inside Business Profile to log in with username <strong>Bharay Gull</strong>.
          </p>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'pages', label: 'Pages & Sub-Pages', icon: FileText },
    { id: 'seo', label: 'SEO Manager', icon: SearchCheck },
    { id: 'catalog', label: 'Showcase Grid', icon: Layers },
    { id: 'blog', label: 'Blog Posts', icon: Globe },
    { id: 'settings', label: 'Business Profile', icon: Settings },
    { id: 'inquiries', label: 'Inquiries', icon: Inbox },
  ];

  const serviceCount = pages.filter(isServiceMenuPage).length;

  return (
    <div className="min-h-screen bg-[#FAF5F0] text-[#2C1F1A] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#F3EAE1] border-b lg:border-b-0 lg:border-r border-[#E6DBD0] flex flex-col justify-between shrink-0">
        <div>
          <div className="px-5 h-16 flex items-center justify-between border-b border-[#E6DBD0]">
            <BrandLogo compact />
          </div>
          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2C1F1A] text-white font-medium shadow-xs'
                      : 'text-[#5C463B] hover:text-[#2C1F1A] hover:bg-[#E9DDD0]/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-[#E6DBD0] space-y-3 text-xs">
          <div className="text-[#6E594D] truncate">{user.email}</div>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'home' })}
              className="text-[#2C1F1A] font-medium hover:text-[#A96F47] cursor-pointer"
            >
              View Website
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-1 text-[#6E594D] hover:text-[#2C1F1A] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-6 md:px-8 border-b border-[#E6DBD0] flex items-center justify-between gap-4 bg-white">
          <div className="text-sm text-[#6E594D] truncate">
            Admin <span className="text-[#C29774] mx-1.5">/</span>
            <span className="text-[#2C1F1A] font-semibold">
              {navItems.find((n) => n.id === tab)?.label}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openPageModal(null, 'content')}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] whitespace-nowrap cursor-pointer transition-colors"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Add Page</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'home' })}
              className="px-3.5 py-1.5 text-xs border border-[#DFD1C4] text-[#2C1F1A] hover:bg-[#FAF5F0] rounded-full whitespace-nowrap cursor-pointer transition-colors"
            >
              View Site
            </button>
          </div>
        </header>

        {notice && (
          <div className="mx-6 md:mx-8 mt-4 bg-[#ECCEB8]/45 border border-[#C29774]/60 text-[#2C1F1A] rounded-2xl px-4 py-2.5 text-xs font-medium">
            {notice}
          </div>
        )}

        <main className="p-6 md:p-8 flex-1 space-y-8 overflow-y-auto">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
                <div className="bg-white border border-[#E6DBD0] rounded-2xl p-5 shadow-xs">
                  <div className="text-xs text-[#6E594D]">Total Pages</div>
                  <div className="text-3xl font-display font-bold text-[#2C1F1A] mt-2">{pages.length}</div>
                </div>
                <div className="bg-white border border-[#E6DBD0] rounded-2xl p-5 shadow-xs">
                  <div className="text-xs text-[#6E594D]">Service Sub-Pages</div>
                  <div className="text-3xl font-display font-bold text-[#A96F47] mt-2">{serviceCount}</div>
                </div>
                <div className="bg-white border border-[#E6DBD0] rounded-2xl p-5 shadow-xs">
                  <div className="text-xs text-[#6E594D]">Showcase Cards</div>
                  <div className="text-3xl font-display font-bold text-[#2C1F1A] mt-2">{catalogItems.length}</div>
                </div>
                <div className="bg-white border border-[#E6DBD0] rounded-2xl p-5 shadow-xs">
                  <div className="text-xs text-[#6E594D]">Blog Articles</div>
                  <div className="text-3xl font-display font-bold text-[#2C1F1A] mt-2">{blogPosts.length}</div>
                </div>
              </div>

              <div className="bg-white border border-[#E6DBD0] rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
                <div className="space-y-1 max-w-xl">
                  <h2 className="text-base font-display font-semibold text-[#2C1F1A]">
                    Quick Actions
                  </h2>
                  <p className="text-xs text-[#6E594D] leading-relaxed">
                    All built-in pages, service sub-pages, and custom pages are active and safe. Select any section below to update content, SEO, or customer inquiries.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTab('seo')}
                    className="px-4 py-2 text-xs font-semibold bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] cursor-pointer transition-colors"
                  >
                    Open SEO Manager
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('pages')}
                    className="px-4 py-2 text-xs font-semibold bg-[#2C1F1A] text-white rounded-full hover:bg-[#413028] cursor-pointer transition-colors"
                  >
                    Manage Pages
                  </button>
                  <button
                    type="button"
                    onClick={onSyncGoogle}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#DFD1C4] text-[#2C1F1A] rounded-full hover:bg-[#FAF5F0] cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh Google</span>
                  </button>
                  {googleProfile && (
                    <button
                      type="button"
                      onClick={handleApplyGoogleProfile}
                      className="px-4 py-2 text-xs font-medium bg-[#F3EAE1] text-[#2C1F1A] rounded-full hover:bg-[#E6DBD0] cursor-pointer transition-colors"
                    >
                      Save Synced Profile
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PAGES & SUB-PAGES */}
          {tab === 'pages' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-display font-bold text-[#2C1F1A]">
                    Pages &amp; Services Sub-Pages
                  </h2>
                  <p className="text-xs text-[#6E594D] mt-1">
                    Edit existing pages, toggle Services dropdown visibility, or create new pages with full SEO metadata.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openPageModal(null, 'content')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] cursor-pointer transition-colors"
                >
                  <FilePlus2 className="w-4 h-4" />
                  <span>Add New Page</span>
                </button>
              </div>

              <div className="bg-white border border-[#E6DBD0] rounded-3xl overflow-x-auto shadow-xs">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-[#EFE6DD] bg-[#FAF5F0] text-xs text-[#6E594D]">
                    <tr>
                      <th className="py-3.5 px-5 font-semibold">Page</th>
                      <th className="py-3.5 px-4 font-semibold">Slug</th>
                      <th className="py-3.5 px-4 font-semibold">Type</th>
                      <th className="py-3.5 px-4 font-semibold">SEO Title Length</th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                      <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E6DC]">
                    {pages
                      .slice()
                      .sort((a, b) => a.order - b.order)
                      .map((p) => {
                        const isProtected = defaultPageIds.has(p.id);
                        return (
                          <tr key={p.id} className="hover:bg-[#FAF5F0]/60 transition-colors">
                            <td className="py-3.5 px-5 font-medium text-[#2C1F1A]">
                              <div className="flex flex-wrap items-center gap-2">
                                <span>{p.title}</span>
                                <span
                                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                    isProtected
                                      ? 'bg-[#ECCEB8]/45 text-[#8B5734]'
                                      : 'bg-[#EDE9E5] text-[#5C463B]'
                                  }`}
                                >
                                  {isProtected ? 'Built-in' : 'Custom'}
                                </span>
                                {isServiceMenuPage(p) && (
                                  <span className="text-[11px] text-[#A96F47] font-normal">
                                    · In Services
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-[#6E594D]">
                              /{p.category === 'service' ? 'services/' : ''}
                              {p.slug}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#5C463B] capitalize">
                              {p.category}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-[#6E594D] tabular-nums">
                              {(p.seoTitle || '').length} chars
                            </td>
                            <td className="py-3.5 px-4 text-xs">
                              <span
                                className={`px-2.5 py-0.5 rounded-full font-medium ${
                                  p.published
                                    ? 'bg-emerald-50 text-emerald-800'
                                    : 'bg-amber-50 text-amber-800'
                                }`}
                              >
                                {p.published ? 'Published' : 'Draft'}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openPageModal(p, 'seo')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#8B5734] bg-[#FAF5F0] border border-[#E6DBD0] hover:border-[#A96F47] rounded-full cursor-pointer mr-1.5"
                                aria-label={`Edit SEO for ${p.title}`}
                              >
                                <SearchCheck className="w-3.5 h-3.5" />
                                <span>SEO</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openPageModal(p, 'content')}
                                className="p-1.5 text-[#6E594D] hover:text-[#2C1F1A] cursor-pointer"
                                aria-label={`Edit ${p.title}`}
                                title="Edit page content & Arabic"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              {isProtected ? (
                                <button
                                  type="button"
                                  onClick={() => handleTogglePagePublished(p)}
                                  className="p-1.5 text-[#6E594D] hover:text-[#A96F47] cursor-pointer ml-1"
                                  aria-label={p.published ? `Hide ${p.title} (keep safe)` : `Publish ${p.title}`}
                                  title={
                                    p.published
                                      ? 'Hide as Draft (built-in pages stay safe)'
                                      : 'Restore & Publish live'
                                  }
                                >
                                  {p.published ? (
                                    <EyeOff className="w-4 h-4" />
                                  ) : (
                                    <Eye className="w-4 h-4" />
                                  )}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleDeletePage(p)}
                                  className="p-1.5 text-[#9A8577] hover:text-red-700 cursor-pointer ml-1"
                                  aria-label={`Delete ${p.title}`}
                                  title="Delete custom page"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CLEAN SEO MANAGER WITH TOP PAGE-NAME SELECTOR */}
          {tab === 'seo' && (() => {
            const sortedPages = pages.slice().sort((a, b) => a.order - b.order);
            const selectedPage =
              selectedSeoId === '__home__'
                ? null
                : sortedPages.find((p) => p.id === selectedSeoId) || null;
            const liveBase = 'https://al-rabeh-metal-scrap-tr.vercel.app';
            const liveUrl = selectedPage
              ? selectedPage.seoCanonical ||
                `${liveBase}/${selectedPage.category === 'service' ? 'services/' : ''}${selectedPage.slug}`
              : `${liveBase}/`;
            const previewTitle = selectedPage
              ? pageSeoTitle || `${selectedPage.title} – ${settings.businessName}`
              : settingsForm.defaultMetaTitle || settings.businessName;
            const previewDesc = selectedPage
              ? pageSeoDesc || selectedPage.heroSubtitle || settings.defaultMetaDescription
              : settingsForm.defaultMetaDescription;

            return (
              <div className="space-y-6">
                {/* Top Header + Download sitemap.xml */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-display font-bold text-[#2C1F1A]">
                      Select Page for SEO
                    </h2>
                    <p className="text-xs text-[#6E594D] mt-0.5">
                      Click any page name below to edit its Google title, description, and keywords.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => downloadFile('sitemap.xml', sitemapXml, 'application/xml')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#2C1F1A] text-white rounded-full hover:bg-[#413028] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download sitemap.xml</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openPageModal(null, 'seo')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] cursor-pointer"
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                      <span>Add New Page</span>
                    </button>
                  </div>
                </div>

                {/* Top Horizontal Page Selector Bar */}
                <div className="bg-white border border-[#E6DBD0] rounded-3xl p-4 shadow-xs">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedSeoId('__home__')}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        selectedSeoId === '__home__'
                          ? 'bg-[#A96F47] text-white shadow-sm'
                          : 'bg-[#FAF5F0] text-[#5C463B] border border-[#E6DBD0] hover:border-[#A96F47]'
                      }`}
                    >
                      Home Page
                    </button>
                    {sortedPages.map((p) => {
                      const active = selectedSeoId === p.id;
                      return (
                        <button
                          key={`sel-${p.id}`}
                          type="button"
                          onClick={() => setSelectedSeoId(p.id)}
                          className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#A96F47] text-white shadow-sm'
                              : 'bg-[#FAF5F0] text-[#5C463B] border border-[#E6DBD0] hover:border-[#A96F47]'
                          }`}
                        >
                          {p.navLabel || p.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Inline SEO Editor for Selected Page */}
                <form
                  onSubmit={handleSaveSelectedPageSeo}
                  className="bg-white border border-[#E6DBD0] rounded-3xl p-6 md:p-8 space-y-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE6DD] pb-4">
                    <div className="min-w-0">
                      <h3 className="text-lg font-display font-bold text-[#2C1F1A] truncate">
                        {selectedPage ? selectedPage.title : 'Home Page SEO'}
                      </h3>
                      <p className="text-xs font-mono text-[#8B5734] truncate mt-0.5">{liveUrl}</p>
                    </div>
                    <button
                      type="submit"
                      disabled={selectedPage ? savingPageSeo : savingSettings}
                      className="px-6 py-2.5 text-xs font-semibold bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] disabled:opacity-50 cursor-pointer transition-colors"
                    >
                      {(selectedPage ? savingPageSeo : savingSettings) ? 'Saving...' : 'Save SEO'}
                    </button>
                  </div>

                  {/* Live Google Preview */}
                  <div className="bg-[#FAF5F0] border border-[#E6DBD0] rounded-2xl p-4 space-y-0.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8B5734]">
                      Google Preview
                    </div>
                    <div className="text-xs text-emerald-800 truncate">{liveUrl}</div>
                    <div className="text-base text-[#1a0dab] font-medium line-clamp-1">
                      {previewTitle}
                    </div>
                    <div className="text-xs text-neutral-700 line-clamp-2">{previewDesc}</div>
                  </div>

                  <label className="block space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#5C463B] font-medium">Meta Title (30–60 chars ideal)</span>
                      <span className="font-mono text-[#8A7568] tabular-nums">
                        {(selectedPage ? pageSeoTitle : settingsForm.defaultMetaTitle).length} / 120
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={120}
                      value={selectedPage ? pageSeoTitle : settingsForm.defaultMetaTitle}
                      onChange={(e) =>
                        selectedPage
                          ? setPageSeoTitle(e.target.value)
                          : setSettingsForm({ ...settingsForm, defaultMetaTitle: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </label>

                  <label className="block space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#5C463B] font-medium">
                        Meta Description (120–160 chars ideal)
                      </span>
                      <span className="font-mono text-[#8A7568] tabular-nums">
                        {(selectedPage ? pageSeoDesc : settingsForm.defaultMetaDescription).length} / 320
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={320}
                      value={selectedPage ? pageSeoDesc : settingsForm.defaultMetaDescription}
                      onChange={(e) =>
                        selectedPage
                          ? setPageSeoDesc(e.target.value)
                          : setSettingsForm({
                              ...settingsForm,
                              defaultMetaDescription: e.target.value,
                            })
                      }
                      className={INPUT_CLS}
                    />
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="block space-y-1.5 text-xs">
                      <span className="text-[#5C463B] font-medium">Keywords (comma separated)</span>
                      <input
                        type="text"
                        maxLength={300}
                        value={selectedPage ? pageSeoKeywords : settingsForm.defaultKeywords}
                        onChange={(e) =>
                          selectedPage
                            ? setPageSeoKeywords(e.target.value)
                            : setSettingsForm({ ...settingsForm, defaultKeywords: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </label>
                    <label className="block space-y-1.5 text-xs">
                      <span className="text-[#5C463B] font-medium">OpenGraph Image URL</span>
                      <input
                        type="text"
                        maxLength={600}
                        value={selectedPage ? pageSeoOgImage : settingsForm.defaultOgImage}
                        onChange={(e) =>
                          selectedPage
                            ? setPageSeoOgImage(e.target.value)
                            : setSettingsForm({ ...settingsForm, defaultOgImage: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </label>
                  </div>

                  {selectedPage && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                      <label className="block space-y-1.5 text-xs">
                        <span className="text-[#5C463B] font-medium">Canonical URL (optional)</span>
                        <input
                          type="text"
                          maxLength={300}
                          value={pageSeoCanonical}
                          onChange={(e) => setPageSeoCanonical(e.target.value)}
                          placeholder={liveUrl}
                          className={INPUT_CLS}
                        />
                      </label>
                      <label className="block space-y-1.5 text-xs">
                        <span className="text-[#5C463B] font-medium">Robots</span>
                        <select
                          value={pageSeoRobots}
                          onChange={(e) => setPageSeoRobots(e.target.value as RobotsDirective)}
                          className={INPUT_CLS}
                        >
                          <option value="index, follow">index, follow</option>
                          <option value="noindex, follow">noindex, follow</option>
                          <option value="index, nofollow">index, nofollow</option>
                          <option value="noindex, nofollow">noindex, nofollow</option>
                        </select>
                      </label>
                      <label className="block space-y-1.5 text-xs">
                        <span className="text-[#5C463B] font-medium">Schema Type</span>
                        <select
                          value={pageSeoSchema}
                          onChange={(e) => setPageSeoSchema(e.target.value as SchemaType)}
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
                  )}
                </form>
              </div>
            );
          })()}

          {/* CATALOG SHOWCASE GRID */}
          {tab === 'catalog' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-display font-bold text-[#2C1F1A]">
                    Scrap Materials Showcase Cards
                  </h2>
                  <p className="text-xs text-[#6E594D] mt-1">
                    Manage homepage showcase cards, categories, grades, and images.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCatalogModal({
                      id: '',
                      slug: '',
                      title: '',
                      subtitle: '',
                      category: 'Non-Ferrous',
                      materialType: 'Copper',
                      volumeRange: '1 - 10 Tons',
                      gradeLevel: 4,
                      priorityLevel: 2,
                      gradeLabel: 'Grade A',
                      volumeLabel: '1–20 Tons',
                      pickupLabel: 'Same Day',
                      image: availablePhotos[0] || ASSETS.copper,
                      description: '',
                      order: catalogItems.length + 1,
                      published: true,
                    });
                    setCatalogOpen(true);
                  }}
                  className="px-5 py-2.5 text-xs font-medium bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] cursor-pointer transition-colors"
                >
                  Add Material Card
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {catalogItems
                  .slice()
                  .sort((a, b) => a.order - b.order)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="bg-white border border-[#E6DBD0] rounded-3xl overflow-hidden flex flex-col shadow-xs"
                    >
                      <div className="h-36 bg-[#EFE6DD] overflow-hidden">
                        <img
                          src={item.image || ASSETS.copper}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="text-xs text-[#A96F47] font-medium">
                            {item.category} · {item.materialType}
                          </div>
                          <div className="font-display font-semibold text-[#2C1F1A] mt-0.5">
                            {item.title}
                          </div>
                          <div className="text-xs text-[#6E594D] mt-0.5">{item.subtitle}</div>
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F0E6DC]">
                          <button
                            type="button"
                            onClick={() => {
                              setCatalogModal(item);
                              setCatalogOpen(true);
                            }}
                            className="p-1.5 text-[#6E594D] hover:text-[#2C1F1A] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCatalogItem(item.id)}
                            className="p-1.5 text-[#9A8577] hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* BLOG POSTS */}
          {tab === 'blog' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-xl font-display font-bold text-[#2C1F1A]">Blog Posts</h2>
                <button
                  type="button"
                  onClick={() => {
                    setBlogModal({
                      id: '',
                      slug: '',
                      title: '',
                      excerpt: '',
                      content: '',
                      image: availablePhotos[0] || ASSETS.heroYard,
                      category: 'Market Update',
                      publishedDate: 'December 2026',
                      seoTitle: '',
                      seoDescription: '',
                      published: true,
                    });
                    setBlogOpen(true);
                  }}
                  className="px-5 py-2.5 text-xs font-medium bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] cursor-pointer transition-colors"
                >
                  New Blog Post
                </button>
              </div>

              <div className="bg-white border border-[#E6DBD0] rounded-3xl divide-y divide-[#F0E6DC] overflow-hidden shadow-xs">
                {blogPosts.map((post) => (
                  <div
                    key={post.id}
                    className="p-4 md:p-5 flex items-center justify-between gap-4 hover:bg-[#FAF5F0]/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-[#6E594D]">
                        {post.category} · {post.publishedDate} ·{' '}
                        {post.published ? 'Published' : 'Draft'}
                      </div>
                      <div className="text-sm font-semibold text-[#2C1F1A] truncate mt-0.5">
                        {post.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setBlogModal(post);
                          setBlogOpen(true);
                        }}
                        className="p-1.5 text-[#6E594D] hover:text-[#2C1F1A] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBlogPost(post.id)}
                        className="p-1.5 text-[#9A8577] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BUSINESS SETTINGS */}
          {tab === 'settings' && (
            <form
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                void saveSiteSettings(settingsForm);
              }}
              className="bg-white border border-[#E6DBD0] rounded-3xl p-6 md:p-8 space-y-5 max-w-4xl shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EFE6DD]">
                <div>
                  <h2 className="text-xl font-display font-bold text-[#2C1F1A]">
                    Business Profile &amp; Hero Copy
                  </h2>
                  <p className="text-xs text-[#6E594D] mt-1">
                    Update phone number, WhatsApp number, owner name, address, Google Maps link, and hero headlines.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-6 py-2 text-xs font-semibold bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] cursor-pointer transition-colors"
                >
                  {savingSettings ? 'Saving...' : 'Save Settings'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Google Business Name</span>
                  <input
                    type="text"
                    required
                    value={settingsForm.businessName}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, businessName: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </label>
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Header Brand Wordmark</span>
                  <input
                    type="text"
                    required
                    value={settingsForm.brandMark}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, brandMark: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </label>
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Owner Name</span>
                  <input
                    type="text"
                    required
                    value={settingsForm.ownerName}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, ownerName: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </label>
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Email</span>
                  <input
                    type="email"
                    required
                    value={settingsForm.email}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, email: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </label>
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">Phone Number</span>
                  <input
                    type="text"
                    value={settingsForm.phone}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, phone: e.target.value })
                    }
                    placeholder="+971 XX XXX XXXX"
                    className={INPUT_CLS}
                  />
                </label>
                <label className="block space-y-1.5 text-xs">
                  <span className="text-[#5C463B] font-medium">WhatsApp Number</span>
                  <input
                    type="text"
                    value={settingsForm.whatsapp}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsapp: e.target.value })
                    }
                    placeholder="+971 XX XXX XXXX"
                    className={INPUT_CLS}
                  />
                </label>
              </div>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#5C463B] font-medium">Working Hours</span>
                <input
                  type="text"
                  value={settingsForm.workingHours}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, workingHours: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#5C463B] font-medium">Address</span>
                <input
                  type="text"
                  required
                  value={settingsForm.address}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, address: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#5C463B] font-medium">Google Maps URL</span>
                <input
                  type="url"
                  required
                  value={settingsForm.mapsUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, mapsUrl: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#5C463B] font-medium">Hero Headline</span>
                <input
                  type="text"
                  required
                  value={settingsForm.heroHeadline}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroHeadline: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#5C463B] font-medium">Showcase Section Headline</span>
                <input
                  type="text"
                  required
                  value={settingsForm.showcaseHeadline}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, showcaseHeadline: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="text-[#5C463B] font-medium">Footer Company Bio</span>
                <textarea
                  rows={3}
                  value={settingsForm.footerBio}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, footerBio: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>

              {/* Secure Admin Username & Password Setup Card */}
              <div className="pt-6 border-t border-[#EFE6DD] space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#ECCEB8]/60 text-[#8B5734] flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-display font-bold text-[#2C1F1A]">
                      Admin Username &amp; Password Login
                    </h3>
                    <p className="text-xs text-[#6E594D]">
                      Set or update the password linked to your verified account so you can log in with username <strong>Bharay Gull</strong> or <strong>Hussain Shahid</strong>.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block space-y-1.5 text-xs">
                    <span className="text-[#5C463B] font-medium">New Password</span>
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={newAdminPassword}
                      onChange={(e) => setNewAdminPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className={INPUT_CLS}
                    />
                  </label>
                  <label className="block space-y-1.5 text-xs">
                    <span className="text-[#5C463B] font-medium">Confirm Password</span>
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={confirmAdminPassword}
                      onChange={(e) => setConfirmAdminPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className={INPUT_CLS}
                    />
                  </label>
                </div>

                {passwordStatus && (
                  <p className="text-xs text-[#8B5734] bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3.5 py-2">
                    {passwordStatus}
                  </p>
                )}

                <button
                  type="button"
                  disabled={savingPassword}
                  onClick={handleSetOrUpdatePassword}
                  className="px-5 py-2 text-xs font-semibold bg-[#2C1F1A] text-white rounded-full hover:bg-[#413028] disabled:opacity-50 cursor-pointer transition-colors"
                >
                  {savingPassword ? 'Saving Password...' : 'Save Admin Password'}
                </button>
              </div>
            </form>
          )}

          {/* INQUIRIES INBOX */}
          {tab === 'inquiries' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-display font-bold text-[#2C1F1A]">
                  Customer Quote Inquiries
                </h2>
                <button
                  type="button"
                  onClick={() => setInquiriesLoaded(false)}
                  className="text-xs text-[#A96F47] hover:text-[#8B5734] font-medium cursor-pointer"
                >
                  Refresh
                </button>
              </div>
              {inquiries.length === 0 ? (
                <div className="bg-white border border-[#E6DBD0] rounded-3xl p-10 text-center text-sm text-[#6E594D] shadow-xs">
                  No quote inquiries yet. Submissions from the website form will appear here.
                </div>
              ) : (
                <div className="space-y-3">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="bg-white border border-[#E6DBD0] rounded-2xl p-5 flex flex-col md:flex-row justify-between gap-4 shadow-xs"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-semibold text-[#2C1F1A]">{inq.name}</span>
                          <span className="text-[#C29774]">·</span>
                          <span className="text-[#5C463B]">{inq.material || 'General'}</span>
                          {inq.quantity && (
                            <>
                              <span className="text-[#C29774]">·</span>
                              <span className="text-[#6E594D] tabular-nums">{inq.quantity}</span>
                            </>
                          )}
                        </div>
                        <div className="text-xs text-[#6E594D]">
                          {inq.phone} · {inq.email}
                        </div>
                        <p className="text-sm text-[#4A382E] pt-1">{inq.message}</p>
                        {inq.images && inq.images.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            {inq.images.map((src, idx) => (
                              <button
                                key={`${inq.id}-img-${idx}`}
                                type="button"
                                onClick={() => setPreviewImg(src)}
                                className="w-16 h-16 rounded-xl overflow-hidden border border-[#E6DBD0] hover:border-[#A96F47] cursor-pointer"
                                title="Click to view full photo"
                              >
                                <img
                                  src={src}
                                  alt={`Customer scrap photo ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0 self-start">
                        <select
                          value={inq.status}
                          onChange={(e) =>
                            handleUpdateInquiryStatus(inq.id, e.target.value as InquiryStatus)
                          }
                          className="bg-[#FAF5F0] border border-[#E6DBD0] rounded-xl px-3 py-1.5 text-xs text-[#2C1F1A]"
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Quoted">Quoted</option>
                          <option value="Closed">Closed</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(inq.id)}
                          className="p-1.5 text-[#9A8577] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Page Editor Modal */}
      {pageModalOpen && (
        <PageEditorModal
          key={`${editingPage?.id || 'new'}-${pageModalTab}`}
          initialPage={editingPage}
          initialTab={pageModalTab}
          availablePhotos={availablePhotos}
          onClose={() => setPageModalOpen(false)}
          onSave={handleSavePage}
        />
      )}

      {/* Catalog Editor Modal */}
      {catalogOpen && catalogModal && (
        <div className="fixed inset-0 z-50 bg-[#2C1F1A]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSaveCatalogItem(catalogModal);
            }}
            className="bg-white border border-[#E6DBD0] rounded-3xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <h3 className="text-lg font-display font-bold text-[#2C1F1A]">
              {catalogModal.id ? 'Edit Showcase Card' : 'Add Showcase Card'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs space-y-1">
                <span className="text-[#5C463B] font-medium">Title *</span>
                <input
                  required
                  value={catalogModal.title}
                  onChange={(e) => setCatalogModal({ ...catalogModal, title: e.target.value })}
                  className={INPUT_CLS}
                />
              </label>
              <label className="block text-xs space-y-1">
                <span className="text-[#5C463B] font-medium">Category</span>
                <select
                  value={catalogModal.category}
                  onChange={(e) =>
                    setCatalogModal({
                      ...catalogModal,
                      category: e.target.value as CatalogCategory,
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="Non-Ferrous">Non-Ferrous</option>
                  <option value="Ferrous">Ferrous</option>
                  <option value="Industrial">Industrial</option>
                </select>
              </label>
            </div>
            <label className="block text-xs space-y-1">
              <span className="text-[#5C463B] font-medium">Subtitle *</span>
              <input
                required
                value={catalogModal.subtitle}
                onChange={(e) => setCatalogModal({ ...catalogModal, subtitle: e.target.value })}
                className={INPUT_CLS}
              />
            </label>
            <div className="grid grid-cols-3 gap-3">
              <label className="block text-xs space-y-1">
                <span className="text-[#5C463B] font-medium">Grade Label</span>
                <input
                  required
                  value={catalogModal.gradeLabel}
                  onChange={(e) => setCatalogModal({ ...catalogModal, gradeLabel: e.target.value })}
                  className={INPUT_CLS}
                />
              </label>
              <label className="block text-xs space-y-1">
                <span className="text-[#5C463B] font-medium">Volume</span>
                <input
                  required
                  value={catalogModal.volumeLabel}
                  onChange={(e) =>
                    setCatalogModal({ ...catalogModal, volumeLabel: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
              <label className="block text-xs space-y-1">
                <span className="text-[#5C463B] font-medium">Pickup</span>
                <input
                  required
                  value={catalogModal.pickupLabel}
                  onChange={(e) =>
                    setCatalogModal({ ...catalogModal, pickupLabel: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>
            <label className="block text-xs space-y-1">
              <span className="text-[#5C463B] font-medium">Image URL</span>
              <input
                value={catalogModal.image}
                onChange={(e) => setCatalogModal({ ...catalogModal, image: e.target.value })}
                className={INPUT_CLS}
              />
            </label>
            <label className="block text-xs space-y-1">
              <span className="text-[#5C463B] font-medium">Description</span>
              <textarea
                rows={3}
                value={catalogModal.description}
                onChange={(e) =>
                  setCatalogModal({ ...catalogModal, description: e.target.value })
                }
                className={INPUT_CLS}
              />
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCatalogOpen(false)}
                className="px-4 py-2 text-xs text-[#6E594D] hover:text-[#2C1F1A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] cursor-pointer"
              >
                Save Card
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Blog Editor Modal */}
      {blogOpen && blogModal && (
        <div className="fixed inset-0 z-50 bg-[#2C1F1A]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSaveBlogPost(blogModal);
            }}
            className="bg-white border border-[#E6DBD0] rounded-3xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <h3 className="text-lg font-display font-bold text-[#2C1F1A]">
              {blogModal.id ? 'Edit Blog Post' : 'New Blog Post'}
            </h3>
            <label className="block text-xs space-y-1">
              <span className="text-[#5C463B] font-medium">Title *</span>
              <input
                required
                value={blogModal.title}
                onChange={(e) => setBlogModal({ ...blogModal, title: e.target.value })}
                className={INPUT_CLS}
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs space-y-1">
                <span className="text-[#5C463B] font-medium">Category</span>
                <input
                  required
                  value={blogModal.category}
                  onChange={(e) => setBlogModal({ ...blogModal, category: e.target.value })}
                  className={INPUT_CLS}
                />
              </label>
              <label className="block text-xs space-y-1">
                <span className="text-[#5C463B] font-medium">Date Label</span>
                <input
                  required
                  value={blogModal.publishedDate}
                  onChange={(e) =>
                    setBlogModal({ ...blogModal, publishedDate: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>
            <label className="block text-xs space-y-1">
              <span className="text-[#5C463B] font-medium">Excerpt *</span>
              <textarea
                rows={2}
                required
                value={blogModal.excerpt}
                onChange={(e) => setBlogModal({ ...blogModal, excerpt: e.target.value })}
                className={INPUT_CLS}
              />
            </label>
            <label className="block text-xs space-y-1">
              <span className="text-[#5C463B] font-medium">Article Content *</span>
              <textarea
                rows={5}
                required
                value={blogModal.content}
                onChange={(e) => setBlogModal({ ...blogModal, content: e.target.value })}
                className={INPUT_CLS}
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs space-y-1">
                <span className="text-[#5C463B] font-medium">SEO Title</span>
                <input
                  value={blogModal.seoTitle}
                  onChange={(e) => setBlogModal({ ...blogModal, seoTitle: e.target.value })}
                  className={INPUT_CLS}
                />
              </label>
              <label className="block text-xs space-y-1">
                <span className="text-[#5C463B] font-medium">SEO Description</span>
                <input
                  value={blogModal.seoDescription}
                  onChange={(e) =>
                    setBlogModal({ ...blogModal, seoDescription: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setBlogOpen(false)}
                className="px-4 py-2 text-xs text-[#6E594D] hover:text-[#2C1F1A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-[#A96F47] text-white rounded-full hover:bg-[#8B5734] cursor-pointer"
              >
                Save Article
              </button>
            </div>
          </form>
        </div>
      )}

      {previewImg && (
        <div
          className="fixed inset-0 z-50 bg-[#2C1F1A]/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImg(null)}
        >
          <img
            src={previewImg}
            alt="Customer scrap attachment"
            className="max-w-full max-h-[88vh] rounded-2xl shadow-2xl border border-white/20"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
