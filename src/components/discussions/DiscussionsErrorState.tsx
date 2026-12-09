/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

interface DiscussionsErrorStateProps {
  error: string;
  onRetry?: () => void;
}

export default function DiscussionsErrorState({ error, onRetry }: DiscussionsErrorStateProps) {
  return (
    <div className="bg-background-primary-default min-h-screen">
      <section className="px-[5%] py-16">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className=" text-5xl md:text-6xl font-bold text-text-primary mb-6">
            Astrology Discussions
          </h1>
          <p className=" text-xl text-text-error-primary leading-relaxed max-w-3xl mx-auto">
            Error loading discussions: {error}
          </p>
          {onRetry && (
            <button 
              onClick={onRetry}
              className="mt-4 px-6 py-3 bg-accent-600 text-text-white font-semibold border border-separator-border hover:bg-accent-700 transition-colors rounded-xl"
            >
              Try Again
            </button>
          )}
        </div>
      </section>
    </div>
  );
}