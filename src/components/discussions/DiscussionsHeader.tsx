"use client";

const STATS = [
  { value: "2.4k", label: "Active Members" },
  { value: "15.7k", label: "Discussions" },
  { value: "89k", label: "Messages" },
];

export default function DiscussionsHeader() {
  return (
    <div className="relative overflow-hidden border-b border-separator-border bg-background-secondary-default">
      <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="mb-4 text-display-4-semibold text-text-primary">Astrology Discussions</h1>
          <p className="mx-auto mb-8 max-w-2xl text-body-regular text-text-secondary">
            Connect with fellow star enthusiasts, share insights, and explore the mysteries of the cosmos together
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-border-button-default bg-background-primary-default px-5 py-3 text-center shadow-xs"
              >
                <div className="text-title-3-semibold text-text-primary">{stat.value}</div>
                <div className="text-body-2-regular text-text-secondary">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
