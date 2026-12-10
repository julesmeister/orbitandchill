/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Link from "next/link";
import { RiArrowRightLine, RiEyeLine, RiSparklingLine, RiTimeLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { ButtonLink } from "@/components/base/buttons/button";
import type { BlogPost } from "@/types/blog";
import { cx } from "@/utils/cx";
import AnimatedZodiacCard from "./AnimatedZodiacCard";
import BlogByline from "./BlogByline";
import SafeImage from "./SafeImage";

const ForwardIcon = ({ className }: { className?: string }) => <RiArrowRightLine aria-hidden="true" className={cx(className, "rtl:rotate-180")} />;

export default function FeaturedPostCard({ post }: { post: BlogPost }) {
  const href = `/discussions/${post.slug}`;
  return (
    <article className="grid overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-card md:grid-cols-2">
      <Link href={href} aria-label={`Read ${post.title}`} className="relative block h-56 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring md:h-full md:min-h-80">
        {post.imageUrl
          ? <SafeImage src={post.imageUrl} alt="" fallbackCategory={post.category} fill priority />
          : <AnimatedZodiacCard category={post.category} />}
      </Link>
      <div className="flex flex-col items-start gap-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Chip color="purple" variant="caption"><RiSparklingLine aria-hidden="true" className="me-1 size-4" />Featured</Chip>
          <Chip color="soft" variant="caption">{post.category}</Chip>
        </div>
        <h3 className="text-title-2-semibold text-text-primary"><Link href={href} className="rounded-md outline-none transition-colors hover:text-accent-600 focus-visible:ring-2 focus-visible:ring-border-focus-ring">{post.title}</Link></h3>
        <p className="line-clamp-3 text-body-regular text-text-secondary">{post.excerpt}</p>
        <div className="flex flex-wrap items-center gap-4 text-caption-1-regular text-text-tertiary">
          <span className="flex items-center gap-1"><RiTimeLine aria-hidden="true" className="size-4" />{post.readTime} min read</span>
          <span className="flex items-center gap-1"><RiEyeLine aria-hidden="true" className="size-4" />{post.viewCount.toLocaleString()} views</span>
        </div>
        <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-4 border-t border-separator-border pt-4">
          <BlogByline author={post.author} avatar={post.authorAvatar} date={post.publishedAt} />
          <Link href={href} legacyBehavior passHref><ButtonLink variant="secondary" trailingIcon={ForwardIcon}>Read article</ButtonLink></Link>
        </div>
        {post.tags.length > 0 && <div className="flex flex-wrap gap-1.5">{post.tags.map((tag) => <Chip key={tag} color="soft" variant="caption">{tag}</Chip>)}</div>}
      </div>
    </article>
  );
}
