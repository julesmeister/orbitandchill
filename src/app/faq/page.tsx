/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RiChat3Line, RiMailLine, RiQuestionLine } from "@remixicon/react";
import { Accordion, AccordionItem } from "@/components/base/accordion/accordion";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import { SearchField } from "@/components/base/search-field/search-field";
import { BRAND } from "@/config/brand";
import { allFAQs, getFAQCategories, searchFAQs, faqToStructuredData } from "@/data/faqData";

const getCategoryColor = (category: string) => {
  switch (category) {
    case "general":
      return "var(--color-brand-sky-strong)";
    case "astrology":
      return "var(--color-brand-pink-strong)";
    case "charts":
      return "var(--color-brand-yellow-strong)";
    case "technical":
      return "var(--color-brand-green-strong)";
    case "privacy":
      return "var(--color-text-error-primary)";
    default:
      return "var(--color-text-primary)";
  }
};

export default function FAQPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = getFAQCategories();
  const filteredFAQs = searchFAQs(searchQuery, selectedCategory);

  const structuredData = {
    ...faqToStructuredData(allFAQs),
    name: "Frequently Asked Questions | " + BRAND.name,
    description: "Find answers to common questions about " + BRAND.name + ", natal charts, and astrology.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
        <div className="min-h-screen bg-background-primary-default">
          <section className="px-6 py-16 md:px-12 lg:px-20">
            <div className="text-center">
              <h1 className="mb-6 text-display-3-semibold text-text-primary">Frequently Asked Questions</h1>
              <p className="text-body-regular text-text-secondary">
                Find answers to common questions about {BRAND.name}, natal charts, and astrology.
              </p>
            </div>
          </section>

          <section className="px-6 py-4 md:px-12 lg:px-20">
            <SearchField aria-label="Search the FAQ" placeholder="Search for answers..." shape="rounded" value={searchQuery} onChange={(v: string) => setSearchQuery(v)} />
          </section>

          <section className="px-6 py-8 md:px-12 lg:px-20">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
              <aside aria-label="FAQ categories" className="self-start overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default shadow-xs lg:col-span-1">
                <div className="border-b border-separator-border px-4 py-3">
                  <h3 className="text-body-semibold text-text-primary">Categories</h3>
                </div>
                <div className="flex flex-col gap-1 p-2">
                  {categories.map((category) => {
                    const active = selectedCategory === category.id;
                    return (
                      <Button key={category.id} variant={active ? "secondary" : "ghost"} onClick={() => setSelectedCategory(category.id)}>
                        <span className="flex w-full min-w-0 items-center justify-between gap-3">
                          <span className="flex min-w-0 items-center gap-2">
                            <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: getCategoryColor(category.id) }} />
                            <span className="truncate">{category.label}</span>
                          </span>
                          <Counter color={active ? "primary" : "neutral"}>{category.count}</Counter>
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </aside>

              <div className="lg:col-span-3">
                {filteredFAQs.length === 0 ? (
                  <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-12 text-center shadow-xs">
                    <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-background-secondary-default">
                      <RiQuestionLine aria-hidden="true" className="size-8 text-foreground-icon-tertiary" />
                    </div>
                    <h3 className="mb-3 text-title-3-semibold text-text-primary">No questions found</h3>
                    <p className="text-body-regular text-text-secondary">Try adjusting your search or browse different categories.</p>
                  </div>
                ) : (
                  <Accordion variant="separated" allowsMultipleExpanded>
                    {filteredFAQs.map((faq) => (
                      <AccordionItem
                        key={faq.id}
                        id={faq.id}
                        title={
                          <span className="flex items-center gap-2">
                            <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: getCategoryColor(faq.category) }} />
                            <span>{faq.question}</span>
                          </span>
                        }
                      >
                        <p className="text-body-regular text-text-secondary">{faq.answer}</p>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </div>
            </div>
          </section>

          <section className="border-t border-separator-border px-6 py-16 md:px-12 lg:px-20">
            <div className="rounded-3xl border border-border-button-default p-12 text-center" style={{ backgroundColor: "var(--color-brand-lavender)" }}>
              <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-text-primary">
                <RiQuestionLine aria-hidden="true" className="size-8 text-text-white" />
              </div>
              <h3 className="mb-4 text-display-4-semibold text-text-primary">Still have questions?</h3>
              <p className="mx-auto mb-8 max-w-2xl text-body-regular text-text-secondary">
                Can&apos;t find what you&apos;re looking for? Our team is here to help you with any questions about astrology, charts, or using our platform.
              </p>
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/contact" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent-600 px-6 text-body-semibold text-text-white transition-colors hover:bg-accent-700">
                  <RiMailLine aria-hidden="true" className="size-5" />
                  <span>Contact Support</span>
                </Link>
                <Link href="/discussions" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border-button-default bg-background-primary-default px-6 text-body-semibold text-text-primary shadow-xs transition-colors hover:bg-background-secondary-hover">
                  <RiChat3Line aria-hidden="true" className="size-5" />
                  <span>Ask Community</span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
