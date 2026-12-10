import { ButtonLink } from "@/components/base/buttons/button";
import Link from "next/link";
import { RiHeartLine, RiLightbulbLine, RiLockLine } from "@remixicon/react";

const GUIDELINES = [
  {
    icon: RiHeartLine,
    title: "Be Respectful",
    text: "Treat all members with kindness and respect, regardless of their level of astrological knowledge.",
  },
  {
    icon: RiLightbulbLine,
    title: "Share Knowledge",
    text: "Share your insights and experiences to help others learn and grow in their astrological journey.",
  },
  {
    icon: RiLockLine,
    title: "Stay On Topic",
    text: "Keep discussions focused on astrology and related topics to maintain the quality of our community.",
  },
];

export default function DiscussionsGuidelinesSection() {
  return (
    <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
      <section className="bg-background-secondary-default px-6 py-10 md:px-12 lg:px-20">
        <div className="text-center">
          <h2 className="mb-3 text-display-4-semibold text-text-primary">Community Guidelines</h2>
          <p className="mx-auto mb-8 max-w-2xl text-body-regular text-text-secondary">
            Help us maintain a welcoming and respectful community for all astrology enthusiasts
          </p>
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {GUIDELINES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs"
                >
                  <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl bg-text-primary text-text-white">
                    <Icon aria-hidden="true" className="size-5" />
                  </div>
                  <h3 className="mb-2 text-body-semibold text-text-primary">{item.title}</h3>
                  <p className="text-body-2-regular text-text-secondary">{item.text}</p>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/community/guidelines" legacyBehavior passHref><ButtonLink>Read Full Guidelines</ButtonLink></Link>
            <Link href="/contact" legacyBehavior passHref><ButtonLink variant="secondary">Report an Issue</ButtonLink></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
