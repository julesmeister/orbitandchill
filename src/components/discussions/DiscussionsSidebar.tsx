"use client";

import Image from 'next/image';
import Link from 'next/link';
import { getAvatarByIdentifier } from '../../utils/avatarUtils';

// Temporary interface for existing mock data
interface DiscussionTemp {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  avatar: string;
  category: string;
  replies: number;
  views: number;
  lastActivity: string;
  isLocked: boolean;
  isPinned: boolean;
  tags: string[];
  upvotes: number;
}

interface DiscussionsSidebarProps {
  categories: string[];
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  mockDiscussions: DiscussionTemp[];
}

export default function DiscussionsSidebar({
  categories,
  selectedCategory,
  setSelectedCategory,
  mockDiscussions
}: DiscussionsSidebarProps) {
  return (
    <div className="hidden lg:block w-80 flex-shrink-0">
      <div className="sticky top-6 space-y-4">
        {/* Quick Actions */}
        <div className="bg-background-primary-default rounded-lg border border-separator-border p-4">
          <h3 className="text-base font-semibold text-text-primary mb-3">Quick Actions</h3>
          <div className="space-y-2">
            <Link 
              href="/discussions/new"
              className="block w-full bg-accent-600 text-text-white px-4 py-3 rounded-lg font-medium hover:bg-accent-700 transition-colors text-sm text-center"
            >
              Start New Discussion
            </Link>
            <button className="w-full bg-background-secondary-default text-text-secondary px-4 py-3 rounded-lg font-medium hover:bg-background-tertiary-hover transition-colors text-sm">
              Browse Popular Topics
            </button>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-background-primary-default rounded-lg border border-separator-border p-4">
          <h3 className="text-base font-semibold text-text-primary mb-3">Categories</h3>
          <div className="space-y-2">
            {categories.slice(1).map(category => {
              const isActive = selectedCategory === category;
              const discussionCount = mockDiscussions.filter(d => d.category === category).length;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive 
                      ? 'bg-accent-50 text-accent-700 border border-accent-200' 
                      : 'text-text-secondary hover:bg-background-secondary-hover'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{category}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      isActive ? 'bg-accent-100 text-accent-600' : 'bg-background-secondary-default text-text-tertiary'
                    }`}>
                      {discussionCount}
                    </span>
                  </div>
                </button>
              );
            })}
            <button
              onClick={() => setSelectedCategory('All Categories')}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                selectedCategory === 'All Categories'
                  ? 'bg-accent-50 text-accent-700 border border-accent-200' 
                  : 'text-text-secondary hover:bg-background-secondary-hover'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-medium">All Categories</span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  selectedCategory === 'All Categories' ? 'bg-accent-100 text-accent-600' : 'bg-background-secondary-default text-text-tertiary'
                }`}>
                  {mockDiscussions.length}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Popular Tags */}
        <div className="bg-background-primary-default rounded-lg border border-separator-border p-4">
          <h3 className="text-base font-semibold text-text-primary mb-3">Popular Tags</h3>
          <div className="flex flex-wrap gap-2">
            {[
              'natal-chart', 'mercury-retrograde', 'relationships', 'mars', 'synastry',
              'transits', 'planets', 'houses', 'aspects', 'compatibility'
            ].map(tag => (
              <span
                key={tag}
                className="bg-background-secondary-default text-text-secondary px-2 py-1 rounded text-xs hover:bg-accent-50 hover:text-accent-700 transition-colors cursor-pointer"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-background-primary-default rounded-lg border border-separator-border p-4">
          <h3 className="text-base font-semibold text-text-primary mb-3">Recent Activity</h3>
          <div className="space-y-2">
            {[
              { user: 'AstroMaster', action: 'replied to', topic: 'Mars in Scorpio', time: '5m ago' },
              { user: 'StarSeeker', action: 'started', topic: 'Venus Transit Questions', time: '12m ago' },
              { user: 'CosmicSeer', action: 'liked', topic: 'Mercury Retrograde', time: '1h ago' },
              { user: 'MoonChild', action: 'replied to', topic: 'Synastry Help', time: '2h ago' }
            ].map((activity, index) => (
              <div key={index} className="text-sm">
                <div className="flex items-start space-x-2">
                  <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 mt-0.5">
                    <Image
                      src={getAvatarByIdentifier(activity.user)}
                      alt={activity.user}
                      width={24}
                      height={24}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-text-primary">
                      <span className="font-medium">{activity.user}</span>{' '}
                      <span className="text-text-secondary">{activity.action}</span>{' '}
                      <span className="font-medium text-accent-600 cursor-pointer hover:text-accent-700">
                        {activity.topic}
                      </span>
                    </p>
                    <p className="text-text-tertiary text-xs">{activity.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Community Stats */}
        <div className="bg-background-primary-default rounded-lg border border-separator-border p-4">
          <h3 className="text-base font-semibold text-text-primary mb-3">Community Stats</h3>
          <div className="space-y-3">
            {/* Online Now */}
            <div className="flex items-center justify-between p-2 bg-[var(--color-brand-green)] rounded-lg border border-green-100 hover:bg-[var(--color-brand-green)] transition-colors cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-[var(--color-brand-green)] rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-state-success-text" fill="currentColor" viewBox="0 0 20 20">
                    <circle cx="10" cy="10" r="3"/>
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-state-success-text font-medium uppercase tracking-wide">Online Now</p>
                  <p className="text-base font-bold text-state-success-text">342</p>
                </div>
              </div>
              <div className="text-xs text-state-success-text">active users</div>
            </div>

            {/* Today's Posts */}
            <div className="flex items-center justify-between p-2 bg-accent-50 rounded-lg border border-blue-100 hover:bg-accent-100 transition-colors cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-accent-100 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-accent-700 font-medium uppercase tracking-wide">Today</p>
                  <p className="text-base font-bold text-accent-800">127</p>
                </div>
              </div>
              <div className="text-xs text-accent-600">new posts</div>
            </div>

            {/* This Week */}
            <div className="flex items-center justify-between p-2 bg-[var(--color-brand-lavender)] rounded-lg border border-purple-100 hover:bg-[var(--color-brand-lavender)] transition-colors cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-[var(--color-brand-lavender)] rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-text-primary font-medium uppercase tracking-wide">This Week</p>
                  <p className="text-base font-bold text-text-primary">1,234</p>
                </div>
              </div>
              <div className="text-xs text-text-primary">discussions</div>
            </div>

            {/* Total Members */}
            <div className="flex items-center justify-between p-2 bg-background-secondary-default rounded-lg border border-separator-border hover:bg-background-secondary-hover transition-colors cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-background-tertiary-default rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-text-secondary font-medium uppercase tracking-wide">Total Members</p>
                  <p className="text-base font-bold text-text-primary">24,567</p>
                </div>
              </div>
              <div className="text-xs text-text-secondary">members</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}