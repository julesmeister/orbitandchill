/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { useCarousel } from "@/hooks/useCarousel";
import type { BlogPost } from "@/types/blog";
import { cx } from "@/utils/cx";
import FeaturedPostCard from "./FeaturedPostCard";

const PreviousIcon = ({ className }: { className?: string }) => <RiArrowLeftSLine aria-hidden="true" className={cx(className, "rtl:rotate-180")} />;
const NextIcon = ({ className }: { className?: string }) => <RiArrowRightSLine aria-hidden="true" className={cx(className, "rtl:rotate-180")} />;

export default function FeaturedArticles({ posts, title = "Featured stories" }: { posts: BlogPost[]; title?: string }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const { currentIndex, goToIndex } = useCarousel({ itemCount: posts.length, paused: hovered || focused });
  if (!posts.length) return null;
  const index = Math.min(currentIndex, posts.length - 1);

  return (
    <section
      aria-label={title}
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-caption-1-semibold text-text-tertiary">EDITOR&apos;S PICKS</p><h2 className="mt-1 text-title-2-semibold text-text-primary">{title}</h2></div>
        {posts.length > 1 && <div className="flex items-center gap-2">
          <span className="text-body-2-medium text-text-secondary">{index + 1} / {posts.length}</span>
          <Button variant="secondary" size="small" iconOnly leadingIcon={PreviousIcon} aria-label="Previous featured article" onClick={() => goToIndex((index + posts.length - 1) % posts.length)} />
          <Button variant="secondary" size="small" iconOnly leadingIcon={NextIcon} aria-label="Next featured article" onClick={() => goToIndex((index + 1) % posts.length)} />
        </div>}
      </div>
      <div aria-live="off"><FeaturedPostCard post={posts[index]} /></div>
      {posts.length > 1 && <div className="mt-3 flex justify-center gap-2" aria-label="Choose a featured article">
        {posts.map((post, itemIndex) => <Button key={post.id} size="xs" variant={index === itemIndex ? "primary" : "secondary"} aria-label={`Show featured article ${itemIndex + 1}: ${post.title}`} aria-pressed={index === itemIndex} onClick={() => goToIndex(itemIndex)}>{itemIndex + 1}</Button>)}
      </div>}
    </section>
  );
}
