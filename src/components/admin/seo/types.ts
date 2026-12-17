/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { BRAND } from "@/config/brand";

export interface PageSEOSettings {
  title: string;
  description: string;
  keywords: string[];
  ogImage: string;
  noindex: boolean;
  nofollow: boolean;
}

export interface SEOSettings {
  // Global Meta Settings
  siteName: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultKeywords: string[];
  defaultOGImage: string;
  twitterHandle: string;
  facebookAppId: string;

  // Schema.org Settings
  organizationType: string;
  organizationName: string;
  organizationLogo: string;
  organizationAddress: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  organizationPhone: string;
  organizationEmail: string;

  // Technical SEO
  canonicalBaseURL: string;
  robotsTxt: string;
  sitemapSettings: {
    enabled: boolean;
    priority: number;
    changefreq: string;
    includePosts: boolean;
    includeGuides: boolean;
    includeUserPages: boolean;
  };

  // Analytics
  googleAnalyticsId: string;
  googleTagManagerId: string;
  googleSearchConsoleId: string;
  bingWebmasterToolsId: string;

  // Page-specific SEO
  pageSettings: {
    [key: string]: PageSEOSettings;
  };
}

export type UpdateSEOSetting = (path: string, value: any) => void;

export interface SEOSectionProps {
  settings: SEOSettings;
  update: UpdateSEOSetting;
}

/**
 * Immutable set along a dot path. Page keys like "/chart" contain no dots, so
 * "pageSettings./chart.title" splits cleanly. Untouched branches keep their
 * identity, which lets memoised page cards skip re-rendering.
 */
export function setIn<T>(source: T, path: string, value: any): T {
  const [head, ...rest] = path.split(".");
  const current = (source as any) ?? {};
  return {
    ...current,
    [head]: rest.length === 0 ? value : setIn(current[head], rest.join("."), value),
  } as T;
}

export function parseKeywords(value: string): string[] {
  return value.split(", ").filter((k) => k.trim());
}

export function createDefaultSEOSettings(): SEOSettings {
  return {
    siteName: BRAND.name,
    defaultTitle: `${BRAND.name} - Professional Astrology Charts & Insights`,
    defaultDescription:
      "Generate accurate natal charts, explore astrology insights, and connect with a community of astrology enthusiasts. Professional-grade calculations with modern design.",
    defaultKeywords: ["astrology", "natal chart", "horoscope", "birth chart", "astrology calculator", "zodiac"],
    defaultOGImage: "/images/og-default.jpg",
    twitterHandle: BRAND.socialHandles.twitter,
    facebookAppId: "",

    organizationType: "Organization",
    organizationName: BRAND.name,
    organizationLogo: "/images/logo.png",
    organizationAddress: {
      streetAddress: "",
      addressLocality: "",
      addressRegion: "",
      postalCode: "",
      addressCountry: "US",
    },
    organizationPhone: "",
    organizationEmail: BRAND.email,

    canonicalBaseURL: BRAND.domain,
    robotsTxt: `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /_next/

Sitemap: ${BRAND.domain}/sitemap.xml`,

    sitemapSettings: {
      enabled: true,
      priority: 0.8,
      changefreq: "weekly",
      includePosts: true,
      includeGuides: true,
      includeUserPages: false,
    },

    googleAnalyticsId: "",
    googleTagManagerId: "",
    googleSearchConsoleId: "",
    bingWebmasterToolsId: "",

    pageSettings: {
      "/": {
        title: `Professional Astrology Charts & Matrix Destiny | ${BRAND.name}`,
        description:
          "Generate accurate natal charts with professional-grade calculations. Discover your Matrix Destiny and life purpose through numerology and astrology.",
        keywords: ["astrology", "natal chart", "birth chart", "horoscope", "matrix destiny", "numerology", "astrocartography", "planetary alignment"],
        ogImage: "/images/og-home.jpg",
        noindex: false,
        nofollow: false,
      },
      "/chart": {
        title: `Free Natal Chart Calculator | ${BRAND.name}`,
        description: "Create your personalized natal chart with precise astronomical calculations. Discover your astrological profile instantly.",
        keywords: ["natal chart calculator", "free birth chart", "astrology chart"],
        ogImage: "/images/og-chart.jpg",
        noindex: false,
        nofollow: false,
      },
      "/guides": {
        title: `Astrology Guides & Learning Center | ${BRAND.name}`,
        description: "Learn astrology with our comprehensive guides. From beginner to advanced, master the art of chart interpretation.",
        keywords: ["astrology guides", "learn astrology", "astrology education"],
        ogImage: "/images/og-guides.jpg",
        noindex: false,
        nofollow: false,
      },
      "/astrocartography": {
        title: `Astrocartography Map & Location Analysis | ${BRAND.name}`,
        description:
          "Find your ideal locations around the world with astrocartography. Discover where your planetary lines create opportunities for love, career, and personal growth.",
        keywords: ["astrocartography", "relocation astrology", "planetary lines", "travel astrology"],
        ogImage: "/images/og-astrocartography.jpg",
        noindex: false,
        nofollow: false,
      },
      "/blog": {
        title: `Astrology Blog & Insights | ${BRAND.name}`,
        description:
          "Read the latest astrology insights, cosmic events analysis, and spiritual guidance. Expert articles on planetary movements, zodiac trends, and celestial wisdom.",
        keywords: ["astrology blog", "cosmic insights", "planetary movements", "zodiac trends", "spiritual guidance", "celestial events"],
        ogImage: "/images/og-blog.jpg",
        noindex: false,
        nofollow: false,
      },
      "/discussions": {
        title: `Astrology Community Discussions | ${BRAND.name}`,
        description:
          "Join our vibrant astrology community. Share experiences, ask questions, and connect with fellow astrology enthusiasts. Get chart readings and cosmic guidance.",
        keywords: ["astrology community", "astrology forum", "chart readings", "astrology discussions", "cosmic community", "zodiac forum"],
        ogImage: "/images/og-discussions.jpg",
        noindex: false,
        nofollow: false,
      },
    },
  };
}
