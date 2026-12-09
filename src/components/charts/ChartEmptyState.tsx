/* eslint-disable @typescript-eslint/no-unused-vars */

import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface ChartEmptyStateProps {
  isLoading?: boolean;
  loadingTitle?: string;
  loadingDescription?: string;
  isGenerating?: boolean;
  hasBirthData?: boolean;
}

/**
 * Empty state component displayed when no chart is available
 * Shows dynamic loading messages or onboarding experience
 */
export default function ChartEmptyState({
  isLoading = false,
  loadingTitle,
  loadingDescription,
  isGenerating = false,
  hasBirthData = false
}: ChartEmptyStateProps = {}) {
  const router = useRouter();

  // Dynamic content based on loading state
  const getContent = () => {
    if (isLoading || isGenerating) {
      return {
        title: loadingTitle || (isGenerating ? "Generating Your Chart" : "Loading Chart"),
        description: loadingDescription || (isGenerating
          ? "Calculating planetary positions and aspects..."
          : "Loading your chart data..."),
        icon: isGenerating ? "✨" : "🔮",
        showFeatureCards: false
      };
    }

    // If birth data exists but chart isn't loading, show preparation message
    if (hasBirthData) {
      return {
        title: "Preparing Your Chart",
        description: "Your birth data is ready. We're calculating your cosmic blueprint...",
        icon: "✨",
        showFeatureCards: false
      };
    }

    return {
      title: "Your Cosmic Journey Awaits",
      description: "Unlock the mysteries of your birth chart and discover the celestial blueprint that makes you uniquely you.",
      icon: "⭐",
      showFeatureCards: true
    };
  };

  const content = getContent();

  return (
    <div className="border border-separator-border bg-background-primary-default">
      <div className="p-12 text-center">
        {/* Icon */}
        <div className="w-16 h-16 bg-black flex items-center justify-center mx-auto mb-8">
          {isLoading || isGenerating ? (
            <div className="text-2xl animate-pulse">{content.icon}</div>
          ) : (
            <svg className="w-8 h-8 text-text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
            </svg>
          )}
        </div>

        {/* Heading */}
        <h2 className=" text-4xl md:text-5xl font-bold text-text-primary mb-6">
          {content.title}
        </h2>

        {/* Description */}
        <p className=" text-xl text-text-secondary leading-relaxed max-w-3xl mx-auto mb-12">
          {content.description}
        </p>

        {/* Feature Cards - Only show when not loading */}
        {content.showFeatureCards && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-separator-border mb-12">
          <div className="p-8 border-separator-border md:border-r" style={{ backgroundColor: 'var(--color-brand-lavender)' }}>
            <div className="w-12 h-12 bg-black flex items-center justify-center mb-6 mx-auto">
              <svg className="w-6 h-6 text-text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h3 className=" text-lg font-bold text-text-primary mb-3">Planetary Positions</h3>
            <p className=" text-sm text-text-secondary">Discover where the planets were at your exact moment of birth</p>
          </div>

          <div className="p-8 border-separator-border md:border-r" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
            <div className="w-12 h-12 bg-black flex items-center justify-center mb-6 mx-auto">
              <svg className="w-6 h-6 text-text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <h3 className=" text-lg font-bold text-text-primary mb-3">House System</h3>
            <p className=" text-sm text-text-secondary">Explore the 12 houses that shape different areas of your life</p>
          </div>

          <div className="p-8" style={{ backgroundColor: 'var(--color-brand-yellow)' }}>
            <div className="w-12 h-12 bg-black flex items-center justify-center mb-6 mx-auto">
              <svg className="w-6 h-6 text-text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className=" text-lg font-bold text-text-primary mb-3">Aspects & Energy</h3>
            <p className=" text-sm text-text-secondary">Understand the unique energy patterns in your cosmic design</p>
          </div>
        </div>
        )}

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-3 px-8 py-4 bg-accent-600 text-text-white font-semibold border-2 border-separator-border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/25"
          >
            Create Your Chart
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>

          <button
            onClick={() => router.push('/guides/natal-chart')}
            className="inline-flex items-center gap-3 px-8 py-4 bg-transparent text-text-primary font-semibold border-2 border-separator-border transition-all duration-300 hover:bg-accent-600 hover:text-text-white hover:-translate-y-0.5"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            Learn About Charts
          </button>
        </div>

        {/* Additional Info */}
        <div className="pt-8 border-t border-separator-border">
          <p className=" text-sm text-text-tertiary mb-6">Not sure where to start?</p>
          <div className="flex flex-wrap gap-8 justify-center text-sm">
            <Link href="/faq" className="text-text-primary font-semibold hover:text-text-secondary transition-colors flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              View FAQs
            </Link>
            <Link href="/learning-center" className="text-text-primary font-semibold hover:text-text-secondary transition-colors flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Learning Center
            </Link>
            <Link href="/contact" className="text-text-primary font-semibold hover:text-text-secondary transition-colors flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}