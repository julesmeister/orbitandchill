/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
"use client";

import AdminDropdown from "@/components/reusable/AdminDropdown";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Textarea } from "@/components/base/textarea/textarea";
import { Input } from "@/components/base/input/input";
import { useState, useEffect } from 'react';
import { BRAND } from '@/config/brand';

interface SEOSettings {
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
    [key: string]: {
      title: string;
      description: string;
      keywords: string[];
      ogImage: string;
      noindex: boolean;
      nofollow: boolean;
    };
  };
}

interface SEOTabProps {
  isLoading: boolean;
}

export default function SEOTab({ isLoading }: SEOTabProps) {
  const [activeSection, setActiveSection] = useState('global');
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [seoSettings, setSeoSettings] = useState<SEOSettings>({
    siteName: BRAND.name,
    defaultTitle: `${BRAND.name} - Professional Astrology Charts & Insights`,
    defaultDescription: 'Generate accurate natal charts, explore astrology insights, and connect with a community of astrology enthusiasts. Professional-grade calculations with modern design.',
    defaultKeywords: ['astrology', 'natal chart', 'horoscope', 'birth chart', 'astrology calculator', 'zodiac'],
    defaultOGImage: '/images/og-default.jpg',
    twitterHandle: BRAND.socialHandles.twitter,
    facebookAppId: '',
    
    organizationType: 'Organization',
    organizationName: BRAND.name,
    organizationLogo: '/images/logo.png',
    organizationAddress: {
      streetAddress: '',
      addressLocality: '',
      addressRegion: '',
      postalCode: '',
      addressCountry: 'US'
    },
    organizationPhone: '',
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
      changefreq: 'weekly',
      includePosts: true,
      includeGuides: true,
      includeUserPages: false
    },
    
    googleAnalyticsId: '',
    googleTagManagerId: '',
    googleSearchConsoleId: '',
    bingWebmasterToolsId: '',
    
    pageSettings: {
      '/': {
        title: `Professional Astrology Charts & Matrix Destiny | ${BRAND.name}`,
        description: 'Generate accurate natal charts with professional-grade calculations. Discover your Matrix Destiny and life purpose through numerology and astrology.',
        keywords: ['astrology', 'natal chart', 'birth chart', 'horoscope', 'matrix destiny', 'numerology', 'astrocartography', 'planetary alignment'],
        ogImage: '/images/og-home.jpg',
        noindex: false,
        nofollow: false
      },
      '/chart': {
        title: `Free Natal Chart Calculator | ${BRAND.name}`,
        description: 'Create your personalized natal chart with precise astronomical calculations. Discover your astrological profile instantly.',
        keywords: ['natal chart calculator', 'free birth chart', 'astrology chart'],
        ogImage: '/images/og-chart.jpg',
        noindex: false,
        nofollow: false
      },
      '/guides': {
        title: `Astrology Guides & Learning Center | ${BRAND.name}`,
        description: 'Learn astrology with our comprehensive guides. From beginner to advanced, master the art of chart interpretation.',
        keywords: ['astrology guides', 'learn astrology', 'astrology education'],
        ogImage: '/images/og-guides.jpg',
        noindex: false,
        nofollow: false
      },
      '/astrocartography': {
        title: `Astrocartography Map & Location Analysis | ${BRAND.name}`,
        description: 'Find your ideal locations around the world with astrocartography. Discover where your planetary lines create opportunities for love, career, and personal growth.',
        keywords: ['astrocartography', 'relocation astrology', 'planetary lines', 'travel astrology'],
        ogImage: '/images/og-astrocartography.jpg',
        noindex: false,
        nofollow: false
      },
      '/blog': {
        title: `Astrology Blog & Insights | ${BRAND.name}`,
        description: 'Read the latest astrology insights, cosmic events analysis, and spiritual guidance. Expert articles on planetary movements, zodiac trends, and celestial wisdom.',
        keywords: ['astrology blog', 'cosmic insights', 'planetary movements', 'zodiac trends', 'spiritual guidance', 'celestial events'],
        ogImage: '/images/og-blog.jpg',
        noindex: false,
        nofollow: false
      },
      '/discussions': {
        title: `Astrology Community Discussions | ${BRAND.name}`,
        description: 'Join our vibrant astrology community. Share experiences, ask questions, and connect with fellow astrology enthusiasts. Get chart readings and cosmic guidance.',
        keywords: ['astrology community', 'astrology forum', 'chart readings', 'astrology discussions', 'cosmic community', 'zodiac forum'],
        ogImage: '/images/og-discussions.jpg',
        noindex: false,
        nofollow: false
      }
    }
  });

  const [isSaving, setIsSaving] = useState(false);

  // Load existing SEO settings from database
  useEffect(() => {
    const loadSeoSettings = async () => {
      try {
        const response = await fetch('/api/admin/seo-settings');
        const result = await response.json();

        if (result.success && result.settings) {
          setSeoSettings(prev => ({
            ...prev,
            ...result.settings
          }));
          console.log('✅ SEO settings loaded successfully');
        }
      } catch (error) {
        console.warn('Failed to load SEO settings, using defaults:', error);
      } finally {
        setIsLoadingSettings(false);
      }
    };

    loadSeoSettings();
  }, []);

  const sections = [
    { id: 'global', label: 'Global Meta', icon: '🌐' },
    { id: 'schema', label: 'Schema.org', icon: '📋' },
    { id: 'technical', label: 'Technical SEO', icon: '⚙️' },
    { id: 'analytics', label: 'Analytics', icon: '📊' },
    { id: 'pages', label: 'Page Settings', icon: '📄' },
    { id: 'tools', label: 'SEO Tools', icon: '🔧' }
  ];

  const updateSettings = (path: string, value: any) => {
    setSeoSettings(prev => {
      const keys = path.split('.');
      const newSettings = { ...prev };
      let current: any = newSettings;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      
      return newSettings;
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save SEO settings to Turso database via API
      const response = await fetch('/api/admin/seo-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(seoSettings)
      });

      const result = await response.json();

      if (result.success) {
        console.log('✅ SEO settings saved successfully');
        // Could show success toast here
      } else {
        console.error('❌ Failed to save SEO settings:', result.error);
        // Could show error toast here
      }
    } catch (error) {
      console.error('Error saving SEO settings:', error);
      // Could show error toast here
    } finally {
      setIsSaving(false);
    }
  };

  const generateSitemap = async () => {
    try {
      const response = await fetch('/api/admin/generate-sitemap', {
        method: 'POST'
      });
      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Sitemap generated successfully');
        // Could show success toast here
      } else {
        console.error('❌ Failed to generate sitemap:', result.error);
      }
    } catch (error) {
      console.error('Error generating sitemap:', error);
    }
  };

  const generateRobotsTxt = async () => {
    try {
      const response = await fetch('/api/admin/generate-robots', {
        method: 'POST'
      });
      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Robots.txt generated successfully');
        // Could show success toast here
      } else {
        console.error('❌ Failed to generate robots.txt:', result.error);
      }
    } catch (error) {
      console.error('Error generating robots.txt:', error);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to reset all SEO settings to defaults? This action cannot be undone.')) {
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch('/api/admin/seo-settings', {
        method: 'DELETE'
      });

      const result = await response.json();

      if (result.success) {
        console.log('✅ SEO settings reset successfully');
        // Reload the page to fetch default settings
        window.location.reload();
      } else {
        console.error('❌ Failed to reset SEO settings:', result.error);
      }
    } catch (error) {
      console.error('Error resetting SEO settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const testStructuredData = async () => {
    try {
      // Test structured data with Google's tool
      window.open(`https://search.google.com/test/rich-results?url=${encodeURIComponent(seoSettings.canonicalBaseURL)}`, '_blank');
    } catch (error) {
      console.error('Error opening structured data test:', error);
    }
  };

  if (isLoading || isLoadingSettings) {
    return (
      <div className="bg-background-primary-default border border-separator-border p-8 rounded-2xl">
        <div className="animate-pulse">
          <div className="h-6 bg-background-tertiary-default w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-4 bg-background-tertiary-default w-full"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const renderGlobalMetaSection = () => (
    <div className="space-y-6">
      <div>
        <span className="mb-2 block text-body-medium text-text-primary">Site Name</span>
<Input aria-label="Site Name" value={seoSettings.siteName} onChange={(v: string) => updateSettings('siteName', v)} placeholder="Your site name" />
      </div>

      <div>
        <span className="mb-2 block text-body-medium text-text-primary">Default Title Template</span>
<Input aria-label="Default Title Template" value={seoSettings.defaultTitle} onChange={(v: string) => updateSettings('defaultTitle', v)} placeholder="Default page title" />
        <p className="mt-1 text-sm text-text-tertiary">Use %s as placeholder for page-specific titles</p>
      </div>

      <div>
        <span className="mb-2 block text-body-medium text-text-primary">Default Meta Description</span>
<Textarea aria-label="Default Meta Description" value={seoSettings.defaultDescription} onChange={(v: string) => updateSettings('defaultDescription', v)} rows={3} placeholder="Default meta description for pages" />
        <p className="mt-1 text-sm text-text-tertiary">
          {seoSettings.defaultDescription.length}/160 characters
        </p>
      </div>

      <div>
        <span className="mb-2 block text-body-medium text-text-primary">Default Keywords</span>
<Input aria-label="Default Keywords" value={seoSettings.defaultKeywords.join(', ')} onChange={(v: string) => updateSettings('defaultKeywords', v.split(', ').filter(k => k.trim()))} placeholder="keyword1, keyword2, keyword3" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <span className="mb-2 block text-body-medium text-text-primary">Twitter Handle</span>
<Input aria-label="Twitter Handle" value={seoSettings.twitterHandle} onChange={(v: string) => updateSettings('twitterHandle', v)} placeholder="@yourusername" />
        </div>

        <div>
          <span className="mb-2 block text-body-medium text-text-primary">Facebook App ID</span>
<Input aria-label="Facebook App ID" value={seoSettings.facebookAppId} onChange={(v: string) => updateSettings('facebookAppId', v)} placeholder="123456789" />
        </div>
      </div>
    </div>
  );

  const renderAnalyticsSection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <span className="mb-2 block text-body-medium text-text-primary">Google Analytics 4 ID</span>
<Input aria-label="Google Analytics 4 ID" value={seoSettings.googleAnalyticsId} onChange={(v: string) => updateSettings('googleAnalyticsId', v)} placeholder="G-XXXXXXXXXX" />
        </div>

        <div>
          <span className="mb-2 block text-body-medium text-text-primary">Google Tag Manager ID</span>
<Input aria-label="Google Tag Manager ID" value={seoSettings.googleTagManagerId} onChange={(v: string) => updateSettings('googleTagManagerId', v)} placeholder="GTM-XXXXXXX" />
        </div>

        <div>
          <span className="mb-2 block text-body-medium text-text-primary">Google Search Console</span>
<Input aria-label="Google Search Console" value={seoSettings.googleSearchConsoleId} onChange={(v: string) => updateSettings('googleSearchConsoleId', v)} placeholder="Verification meta tag content" />
        </div>

        <div>
          <span className="mb-2 block text-body-medium text-text-primary">Bing Webmaster Tools</span>
<Input aria-label="Bing Webmaster Tools" value={seoSettings.bingWebmasterToolsId} onChange={(v: string) => updateSettings('bingWebmasterToolsId', v)} placeholder="Verification meta tag content" />
        </div>
      </div>

      <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl" style={{ backgroundColor: 'var(--color-brand-lavender)' }}>
        <h4 className=" text-lg font-bold text-text-primary mb-4">Quick Links</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="https://analytics.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 px-4 py-2 bg-accent-600 text-text-white border border-separator-border font-medium transition-all duration-300 rounded-xl"
          >
            <span>Google Analytics</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 px-4 py-2 bg-background-primary-default text-text-primary border border-separator-border font-medium transition-all duration-300 hover:bg-accent-600 hover:text-text-white rounded-xl"
          >
            <span>Search Console</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          <a
            href="https://www.bing.com/webmasters"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 px-4 py-2 bg-background-primary-default text-text-primary border border-separator-border font-medium transition-all duration-300 hover:bg-accent-600 hover:text-text-white rounded-xl"
          >
            <span>Bing Webmaster</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );

  const renderPageSettingsSection = () => (
    <div className="space-y-8">
      {Object.entries(seoSettings.pageSettings).map(([path, settings]) => (
        <div key={path} className="bg-background-primary-default border border-separator-border p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <h4 className=" text-lg font-bold text-text-primary">
              Page: {path === '/' ? 'Homepage' : path}
            </h4>
            <span className="px-3 py-1 bg-text-primary text-text-white text-sm">{path}</span>
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            <div>
              <span className="mb-2 block text-body-medium text-text-primary">Page Title</span>
<Input aria-label="Page Title" value={settings.title} onChange={(v: string) => updateSettings(`pageSettings.${path}.title`, v)} placeholder="Page title" />
              <p className="mt-1 text-sm text-text-tertiary">
                {settings.title.length}/60 characters
              </p>
            </div>

            <div>
              <span className="mb-2 block text-body-medium text-text-primary">Meta Description</span>
<Textarea aria-label="Meta Description" value={settings.description} onChange={(v: string) => updateSettings(`pageSettings.${path}.description`, v)} rows={3} placeholder="Page meta description" />
              <p className="mt-1 text-sm text-text-tertiary">
                {settings.description.length}/160 characters
              </p>
            </div>

            <div>
              <span className="mb-2 block text-body-medium text-text-primary">Keywords</span>
<Input aria-label="Keywords" value={settings.keywords.join(', ')} onChange={(v: string) => updateSettings(`pageSettings.${path}.keywords`, v.split(', ').filter(k => k.trim()))} placeholder="keyword1, keyword2, keyword3" />
              <p className="mt-1 text-sm text-text-tertiary">
                {settings.keywords.length} keywords
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <span className="mb-2 block text-body-medium text-text-primary">Open Graph Image</span>
<Input aria-label="Open Graph Image" value={settings.ogImage} onChange={(v: string) => updateSettings(`pageSettings.${path}.ogImage`, v)} placeholder="/images/og-page.jpg" />
              </div>

              <div className="flex items-center space-x-4 pt-6">
                <Checkbox isSelected={settings.noindex} onChange={(selected: boolean) => updateSettings(`pageSettings.${path}.noindex`, selected)}>No Index</Checkbox>
              </div>

              <div className="flex items-center space-x-4 pt-6">
                <Checkbox isSelected={settings.nofollow} onChange={(selected: boolean) => updateSettings(`pageSettings.${path}.nofollow`, selected)}>No Follow</Checkbox>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Add New Page Button */}
      <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl" style={{ backgroundColor: 'var(--color-brand-lavender)' }}>
        <h4 className=" text-lg font-bold text-text-primary mb-4">Add New Page SEO</h4>
        <div className="flex gap-4">
          <div className="flex-1"><Input aria-label="/new-page-path" placeholder="/new-page-path" /></div>
          <Button variant="primary">Add Page</Button>
        </div>
      </div>
    </div>
  );

  const renderSEOToolsSection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
          <h4 className=" text-lg font-bold text-text-primary mb-4">Sitemap Management</h4>
          <p className=" text-text-secondary mb-4">
            Generate and manage your XML sitemap for better search engine crawling.
          </p>
          <div className="space-y-3">
            <Button variant="primary" className="w-full" onClick={generateSitemap}>Generate Sitemap</Button>
            <a
              href="/sitemap.xml"
              target="_blank"
              className="block w-full px-4 py-2 bg-background-primary-default text-text-primary border border-separator-border font-medium transition-all duration-300 hover:bg-accent-600 hover:text-text-white text-center rounded-xl"
            >
              View Current Sitemap
            </a>
          </div>
        </div>

        <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl" style={{ backgroundColor: 'var(--color-brand-yellow)' }}>
          <h4 className=" text-lg font-bold text-text-primary mb-4">Schema Testing</h4>
          <p className=" text-text-secondary mb-4">
            Test your structured data with Google's Rich Results Test.
          </p>
          <div className="space-y-3">
            <Button variant="primary" className="w-full" onClick={testStructuredData}>Test Structured Data</Button>
            <a
              href="https://search.google.com/test/rich-results"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full px-4 py-2 bg-background-primary-default text-text-primary border border-separator-border font-medium transition-all duration-300 hover:bg-accent-600 hover:text-text-white text-center rounded-xl"
            >
              Open Testing Tool
            </a>
          </div>
        </div>
      </div>

      <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl">
        <h4 className=" text-lg font-bold text-text-primary mb-4">SEO Analysis</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 border border-separator-border rounded-2xl" style={{ backgroundColor: 'var(--color-brand-green)' }}>
            <div className=" text-2xl font-bold text-text-primary">85</div>
            <div className=" text-sm text-text-primary">SEO Score</div>
          </div>
          <div className="text-center p-4 border border-separator-border rounded-2xl" style={{ backgroundColor: 'var(--color-brand-pink)' }}>
            <div className=" text-2xl font-bold text-text-primary">24</div>
            <div className=" text-sm text-text-primary">Indexed Pages</div>
          </div>
          <div className="text-center p-4 border border-separator-border rounded-2xl" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
            <div className=" text-2xl font-bold text-text-primary">156</div>
            <div className=" text-sm text-text-primary">Backlinks</div>
          </div>
          <div className="text-center p-4 border border-separator-border rounded-2xl" style={{ backgroundColor: 'var(--color-brand-yellow)' }}>
            <div className=" text-2xl font-bold text-text-primary">3.2s</div>
            <div className=" text-sm text-text-primary">Page Speed</div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSchemaSection = () => (
    <div className="space-y-6">
      <div>
        <span className="mb-2 block text-body-medium text-text-primary">Organization Type</span>
<AdminDropdown options={[{ value: "Organization", label: "Organization" }, { value: "Corporation", label: "Corporation" }, { value: "LocalBusiness", label: "Local Business" }, { value: "ProfessionalService", label: "Professional Service" }, { value: "WebSite", label: "Website" }]} value={seoSettings.organizationType} onChange={(v: string) => updateSettings('organizationType', v)} className="w-full" />
      </div>

      <div>
        <span className="mb-2 block text-body-medium text-text-primary">Organization Name</span>
<Input aria-label="Organization Name" value={seoSettings.organizationName} onChange={(v: string) => updateSettings('organizationName', v)} placeholder="Your organization name" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <span className="mb-2 block text-body-medium text-text-primary">Organization Logo URL</span>
<Input aria-label="Organization Logo URL" value={seoSettings.organizationLogo} onChange={(v: string) => updateSettings('organizationLogo', v)} placeholder="/images/logo.png" />
        </div>

        <div>
          <span className="mb-2 block text-body-medium text-text-primary">Organization Email</span>
<Input aria-label="Organization Email" type="email" value={seoSettings.organizationEmail} onChange={(v: string) => updateSettings('organizationEmail', v)} placeholder="contact@example.com" />
        </div>
      </div>

      <div>
        <span className="mb-2 block text-body-medium text-text-primary">Organization Phone</span>
<Input aria-label="Organization Phone" type="tel" value={seoSettings.organizationPhone} onChange={(v: string) => updateSettings('organizationPhone', v)} placeholder="+1-555-123-4567" />
      </div>

      <div className="space-y-4">
        <h4 className=" text-lg font-bold text-text-primary">Organization Address</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="mb-2 block text-body-medium text-text-primary">Street Address</span>
<Input aria-label="Street Address" value={seoSettings.organizationAddress.streetAddress} onChange={(v: string) => updateSettings('organizationAddress.streetAddress', v)} placeholder="123 Main Street" />
          </div>

          <div>
            <span className="mb-2 block text-body-medium text-text-primary">City</span>
<Input aria-label="City" value={seoSettings.organizationAddress.addressLocality} onChange={(v: string) => updateSettings('organizationAddress.addressLocality', v)} placeholder="New York" />
          </div>

          <div>
            <span className="mb-2 block text-body-medium text-text-primary">State/Region</span>
<Input aria-label="State/Region" value={seoSettings.organizationAddress.addressRegion} onChange={(v: string) => updateSettings('organizationAddress.addressRegion', v)} placeholder="NY" />
          </div>

          <div>
            <span className="mb-2 block text-body-medium text-text-primary">Postal Code</span>
<Input aria-label="Postal Code" value={seoSettings.organizationAddress.postalCode} onChange={(v: string) => updateSettings('organizationAddress.postalCode', v)} placeholder="10001" />
          </div>
        </div>

        <div>
          <span className="mb-2 block text-body-medium text-text-primary">Country</span>
<AdminDropdown options={[{ value: "US", label: "United States" }, { value: "CA", label: "Canada" }, { value: "GB", label: "United Kingdom" }, { value: "AU", label: "Australia" }, { value: "DE", label: "Germany" }, { value: "FR", label: "France" }, { value: "ES", label: "Spain" }, { value: "IT", label: "Italy" }, { value: "JP", label: "Japan" }, { value: "CN", label: "China" }]} value={seoSettings.organizationAddress.addressCountry} onChange={(v: string) => updateSettings('organizationAddress.addressCountry', v)} className="w-full" />
        </div>
      </div>

      <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl" style={{ backgroundColor: 'var(--color-brand-lavender)' }}>
        <h4 className=" text-lg font-bold text-text-primary mb-4">Schema.org Preview</h4>
        <pre className="font-mono text-xs text-text-primary bg-background-secondary-default p-4 border border-border-button-default overflow-x-auto rounded-2xl">
{`{
  "@context": "https://schema.org",
  "@type": "${seoSettings.organizationType}",
  "name": "${seoSettings.organizationName}",
  "email": "${seoSettings.organizationEmail}",
  "telephone": "${seoSettings.organizationPhone}",
  "logo": "${seoSettings.canonicalBaseURL}${seoSettings.organizationLogo}",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "${seoSettings.organizationAddress.streetAddress}",
    "addressLocality": "${seoSettings.organizationAddress.addressLocality}",
    "addressRegion": "${seoSettings.organizationAddress.addressRegion}",
    "postalCode": "${seoSettings.organizationAddress.postalCode}",
    "addressCountry": "${seoSettings.organizationAddress.addressCountry}"
  }
}`}
        </pre>
      </div>
    </div>
  );

  const renderTechnicalSEOSection = () => (
    <div className="space-y-6">
      <div>
        <span className="mb-2 block text-body-medium text-text-primary">Canonical Base URL</span>
<Input aria-label="Canonical Base URL" type="url" value={seoSettings.canonicalBaseURL} onChange={(v: string) => updateSettings('canonicalBaseURL', v)} placeholder="https://your-domain.com" />
        <p className="mt-1 text-sm text-text-tertiary">
          Used for canonical URLs and absolute links
        </p>
      </div>

      <div>
        <span className="mb-2 block text-body-medium text-text-primary">Robots.txt Content</span>
<Textarea aria-label="Robots.txt Content" value={seoSettings.robotsTxt} onChange={(v: string) => updateSettings('robotsTxt', v)} rows={8} placeholder="User-agent: *&#10;Allow: /&#10;Disallow: /admin/" />
        <div className="flex items-center justify-between mt-2">
          <p className="text-sm text-text-tertiary">
            Configure search engine crawler behavior
          </p>
          <a
            href="/robots.txt"
            target="_blank"
            className="text-sm text-accent-600 hover:text-accent-800"
          >
            View Current →
          </a>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className=" text-lg font-bold text-text-primary">Sitemap Configuration</h4>
        
        <div className="flex items-center space-x-4">
          <Checkbox isSelected={seoSettings.sitemapSettings.enabled} onChange={(selected: boolean) => updateSettings('sitemapSettings.enabled', selected)}>Enable XML Sitemap</Checkbox>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Default Priority
            </label>
            <select
              value={seoSettings.sitemapSettings.priority}
              onChange={(e) => updateSettings('sitemapSettings.priority', parseFloat(e.target.value))}
              className="w-full px-4 py-3 border border-separator-border bg-background-primary-default text-text-primary focus:outline-none focus:border-border-focus-ring rounded-xl"
            >
              <option value={1.0}>1.0 (Highest)</option>
              <option value={0.9}>0.9</option>
              <option value={0.8}>0.8 (High)</option>
              <option value={0.7}>0.7</option>
              <option value={0.6}>0.6</option>
              <option value={0.5}>0.5 (Medium)</option>
              <option value={0.4}>0.4</option>
              <option value={0.3}>0.3</option>
              <option value={0.2}>0.2</option>
              <option value={0.1}>0.1 (Lowest)</option>
            </select>
          </div>

          <div>
            <span className="mb-2 block text-body-medium text-text-primary">Change Frequency</span>
<AdminDropdown options={[{ value: "always", label: "Always" }, { value: "hourly", label: "Hourly" }, { value: "daily", label: "Daily" }, { value: "weekly", label: "Weekly" }, { value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }, { value: "never", label: "Never" }]} value={seoSettings.sitemapSettings.changefreq} onChange={(v: string) => updateSettings('sitemapSettings.changefreq', v)} className="w-full" />
          </div>
        </div>

        <div className="space-y-3">
          <h5 className=" font-semibold text-text-primary">Include in Sitemap:</h5>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Checkbox isSelected={seoSettings.sitemapSettings.includePosts} onChange={(selected: boolean) => updateSettings('sitemapSettings.includePosts', selected)}>Blog Posts</Checkbox>
            
            <Checkbox isSelected={seoSettings.sitemapSettings.includeGuides} onChange={(selected: boolean) => updateSettings('sitemapSettings.includeGuides', selected)}>Guides</Checkbox>
            
            <Checkbox isSelected={seoSettings.sitemapSettings.includeUserPages} onChange={(selected: boolean) => updateSettings('sitemapSettings.includeUserPages', selected)}>User Pages</Checkbox>
          </div>
        </div>
      </div>

      <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
        <h4 className=" text-lg font-bold text-text-primary mb-4">Generate Files</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button variant="primary" className="w-full" onClick={generateRobotsTxt}>Generate robots.txt</Button>
          <Button variant="secondary" className="w-full" onClick={generateSitemap}>Generate sitemap.xml</Button>
        </div>
      </div>
    </div>
  );

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'global':
        return renderGlobalMetaSection();
      case 'schema':
        return renderSchemaSection();
      case 'technical':
        return renderTechnicalSEOSection();
      case 'analytics':
        return renderAnalyticsSection();
      case 'pages':
        return renderPageSettingsSection();
      case 'tools':
        return renderSEOToolsSection();
      default:
        return (
          <div className="text-center py-12">
            <div className=" text-lg text-text-primary">
              {sections.find(s => s.id === activeSection)?.label} settings coming soon!
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-background-primary-default border border-separator-border p-8 rounded-2xl" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className=" text-2xl font-bold text-text-primary">SEO Settings</h2>
            <p className=" text-text-secondary mt-1">
              Manage search engine optimization and analytics
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleReset} disabled={isSaving}>Reset to Defaults</Button>
            <Button variant="primary" onClick={handleSave} disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Changes'}</Button>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-background-primary-default border border-separator-border">
        <div className="flex gap-0 overflow-x-auto">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold text-sm transition-all duration-300 border-r border-separator-border last:border-r-0 whitespace-nowrap ${
                activeSection === section.id
                  ? 'bg-text-primary text-text-white'
                  : 'bg-background-primary-default text-text-primary hover:bg-accent-600 hover:text-text-white'
              }`}
            >
              <span>{section.icon}</span>
              <span>{section.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="bg-background-primary-default border border-separator-border p-8 rounded-2xl">
        {renderActiveSection()}
      </div>
    </div>
  );
}