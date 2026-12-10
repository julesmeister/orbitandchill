/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Link from "next/link";
import { RiArrowRightUpLine, RiEyeLine, RiTimeLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { trackBlogPost } from "@/lib/analytics";
import type { BlogPost } from "@/types/blog";
import AnimatedZodiacCard from "./AnimatedZodiacCard";
import BlogByline from "./BlogByline";
import SafeImage from "./SafeImage";

export default function BlogPostCard({ post }: { post: BlogPost }) {
  const href = `/discussions/${post.slug}`;
  const track = () => trackBlogPost(post.title, post.category);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-xs transition-shadow hover:shadow-card">
      <Link href={href} onClick={track} aria-label={`Read ${post.title}`} className="relative block h-48 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring">
        {post.imageUrl
          ? <SafeImage src={post.imageUrl} alt="" fallbackCategory={post.category} fill />
          : <AnimatedZodiacCard category={post.category} />}
      </Link>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Chip color="purple" variant="caption">{post.category}</Chip>
          <span className="flex items-center gap-1 text-caption-1-regular text-text-tertiary"><RiTimeLine aria-hidden="true" className="size-4" />{post.readTime} min read</span>
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <h3 className="text-title-3-semibold text-text-primary">
            <Link href={href} onClick={track} className="line-clamp-2 rounded-md outline-none transition-colors hover:text-accent-600 focus-visible:ring-2 focus-visible:ring-border-focus-ring">{post.title}</Link>
          </h3>
          <p className="line-clamp-3 text-body-2-regular text-text-secondary">{post.excerpt}</p>
        </div>
        {post.tags.length > 0 && <div className="flex flex-wrap gap-1.5">{post.tags.slice(0, 3).map((tag) => <Chip key={tag} color="soft" variant="caption">{tag}</Chip>)}</div>}
        <div className="flex items-center justify-between gap-3 border-t border-separator-border pt-4">
          <BlogByline author={post.author} avatar={post.authorAvatar} date={post.publishedAt} />
          <span className="flex shrink-0 items-center gap-1 text-caption-1-regular text-text-tertiary"><RiEyeLine aria-hidden="true" className="size-4" />{post.viewCount.toLocaleString()}<RiArrowRightUpLine aria-hidden="true" className="ms-1 size-4 text-foreground-icon-secondary rtl:-scale-x-100" /></span>
        </div>
      </div>
    </article>
  );
}
