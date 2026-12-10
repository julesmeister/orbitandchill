/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { BlogPost } from "@/types/blog";
import BlogArticles from "./BlogArticles";
import FeaturedArticles from "./FeaturedArticles";

Object.assign(globalThis, { React });

const post: BlogPost = {
  id: "1", title: "Understanding the moon", slug: "understanding-the-moon",
  excerpt: "Explore lunar cycles.", content: "", author: "Astrologer", authorId: "author",
  authorAvatar: "", category: "Lunar Astrology", tags: ["full moon"],
  publishedAt: new Date("2025-01-15T12:00:00Z"), updatedAt: new Date("2025-01-15T12:00:00Z"),
  readTime: 4, viewCount: 123, isFeatured: true,
};
const paginationInfo = { currentPage: 1, totalPages: 1, totalPosts: 1, postsPerPage: 9 };
const props = {
  title: "Recent Articles", posts: [post], filters: {}, paginationInfo, isLoading: false, error: null,
  onFiltersChange: () => {}, onPageChange: () => {},
};

test("article cards preserve discussion links and article metadata", () => {
  const html = renderToStaticMarkup(<BlogArticles {...props} />);
  assert.match(html, /href="\/discussions\/understanding-the-moon"/);
  assert.match(html, /Understanding the moon/);
  assert.match(html, /Lunar Astrology/);
  assert.match(html, /4 min read/);
  assert.match(html, /full moon/);
  assert.match(html, /Sort articles/);
});

test("loading, error, and filtered empty states are distinct", () => {
  const loading = renderToStaticMarkup(<BlogArticles {...props} isLoading />);
  assert.match(loading, /Loading articles/);
  assert.doesNotMatch(loading, /Understanding the moon/);
  const error = renderToStaticMarkup(<BlogArticles {...props} error="Network error" />);
  assert.match(error, /Unable to load articles: Network error/);
  const empty = renderToStaticMarkup(<BlogArticles {...props} posts={[]} filters={{ searchQuery: "mars" }} />);
  assert.match(empty, /No articles found/);
  assert.match(empty, /Clear filters/);
});

test("featured carousel exposes controls without rendering offscreen links", () => {
  const other = { ...post, id: "2", title: "Another story", slug: "another-story" };
  const html = renderToStaticMarkup(<FeaturedArticles posts={[post, other]} />);
  assert.match(html, /Previous featured article/);
  assert.match(html, /Next featured article/);
  assert.match(html, /Show featured article 2: Another story/);
  assert.match(html, /href="\/discussions\/understanding-the-moon"/);
  assert.doesNotMatch(html, /href="\/discussions\/another-story"/);
});
