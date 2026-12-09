/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

interface DiscussionsHeroProps {
  title?: string;
  description?: string;
}

export default function DiscussionsHero({ 
  title = "Astrology Discussions",
  description = "Connect with fellow star enthusiasts, share insights, and explore the mysteries of the cosmos together"
}: DiscussionsHeroProps) {
  console.log('🔥 DiscussionsHero is being rendered!', { title, description });
  
  return (
    <>
      {/* Mobile Hero */}
      <section className="md:hidden px-[5%] py-8">
        <div className="text-center">
          <h1 className=" text-3xl font-bold text-text-primary mb-4">
            {title}
          </h1>
          <p className=" text-lg text-text-secondary leading-relaxed">
            {description}
          </p>
        </div>
      </section>

      {/* Desktop Hero */}
      <section className="hidden md:block px-[5%] py-16">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className=" text-5xl lg:text-6xl font-bold text-text-primary mb-6">
            {title}
          </h1>
          <p className=" text-xl text-text-secondary leading-relaxed max-w-3xl mx-auto">
            {description}
          </p>
        </div>
      </section>
    </>
  );
}