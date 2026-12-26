export type PageCategory = 'core' | 'service' | 'custom';
export type CatalogCategory = 'Non-Ferrous' | 'Ferrous' | 'Industrial';
export type RobotsDirective =
  | 'index, follow'
  | 'noindex, follow'
  | 'index, nofollow'
  | 'noindex, nofollow';
export type SchemaType = 'WebPage' | 'Service' | 'AboutPage' | 'ContactPage' | 'FAQPage';
export type InquiryStatus = 'New' | 'Contacted' | 'Quoted' | 'Closed';

export interface SiteSettings {
  businessName: string;
  brandMark: string;
  ownerName: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  plusCode: string;
  mapsUrl: string;
  workingHours: string;
  heroHeadline: string;
  heroSubline: string;
  showcaseHeadline: string;
  heroImage: string;
  footerBio: string;
  socialFacebook: string;
  socialInstagram: string;
  socialYoutube: string;
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  defaultKeywords: string;
  defaultOgImage: string;
  robotsTxt: string;
  placeId: string;
  lat: number;
  lng: number;
  syncedPhotos: string[];
  updatedAt?: unknown;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  navLabel: string;
  category: PageCategory;
  heroHeadline: string;
  heroSubtitle: string;
  heroImage: string;
  bodyContent: string;
  highlights: string[];
  showInNav: boolean;
  showInServicesMenu: boolean;
  order: number;
  published: boolean;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  seoOgImage: string;
  seoCanonical: string;
  seoRobots: RobotsDirective;
  seoSchemaType: SchemaType;
  titleAr?: string;
  navLabelAr?: string;
  heroHeadlineAr?: string;
  heroSubtitleAr?: string;
  bodyContentAr?: string;
  highlightsAr?: string[];
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CatalogItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: CatalogCategory;
  materialType: string;
  volumeRange: string;
  gradeLevel: number;
  priorityLevel: number;
  gradeLabel: string;
  volumeLabel: string;
  pickupLabel: string;
  image: string;
  description: string;
  order: number;
  published: boolean;
  updatedAt?: unknown;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  category: string;
  publishedDate: string;
  seoTitle: string;
  seoDescription: string;
  published: boolean;
  updatedAt?: unknown;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  material: string;
  quantity: string;
  message: string;
  images?: string[];
  status: InquiryStatus;
  createdAt?: unknown;
}

export interface GoogleBusinessProfile {
  placeId: string;
  displayName: string;
  formattedAddress: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteURI?: string;
  googleMapsURI?: string;
  rating?: number;
  userRatingCount?: number;
  weekdayDescriptions?: string[];
  location?: { lat: number; lng: number };
  photos: { url: string; attribution?: string }[];
  reviews?: {
    authorName: string;
    rating: number;
    text: string;
    relativePublishTimeDescription?: string;
  }[];
  loadedAt: number;
}

export type RouteView =
  | { kind: 'home' }
  | { kind: 'page'; slug: string }
  | { kind: 'services' }
  | { kind: 'materials' }
  | { kind: 'blog' }
  | { kind: 'blog-post'; slug: string }
  | { kind: 'contact' }
  | { kind: 'admin' };
