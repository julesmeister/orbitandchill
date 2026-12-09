/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { PremiumStatsCardsProps } from '@/types/premium';

export default function PremiumStatsCards({ features }: PremiumStatsCardsProps) {
  const getEnabledCount = () => features.filter(f => f.isEnabled).length;
  const getPremiumCount = () => features.filter(f => f.isPremium).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-0 border border-separator-border">
      <div className="p-6 border-separator-border md:border-r" style={{ backgroundColor: 'var(--color-brand-lavender)' }}>
        <div className="flex items-center justify-between">
          <div>
            <p className=" text-sm text-text-secondary">Total Features</p>
            <p className=" text-2xl font-bold text-text-primary">{features.length}</p>
          </div>
          <div className="w-10 h-10 bg-text-primary flex items-center justify-center">
            <span className="text-text-white text-lg">⭐</span>
          </div>
        </div>
      </div>
      
      <div className="p-6 border-separator-border md:border-r" style={{ backgroundColor: '#4ade80' }}>
        <div className="flex items-center justify-between">
          <div>
            <p className=" text-sm text-text-secondary">Enabled</p>
            <p className=" text-2xl font-bold text-text-primary">{getEnabledCount()}</p>
          </div>
          <div className="w-10 h-10 bg-text-primary flex items-center justify-center">
            <span className="text-text-white text-lg">✅</span>
          </div>
        </div>
      </div>
      
      <div className="p-6 border-separator-border md:border-r" style={{ backgroundColor: 'var(--color-brand-yellow)' }}>
        <div className="flex items-center justify-between">
          <div>
            <p className=" text-sm text-text-secondary">Premium</p>
            <p className=" text-2xl font-bold text-text-primary">{getPremiumCount()}</p>
          </div>
          <div className="w-10 h-10 bg-text-primary flex items-center justify-center">
            <span className="text-text-white text-lg">💎</span>
          </div>
        </div>
      </div>
      
      <div className="p-6" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
        <div className="flex items-center justify-between">
          <div>
            <p className=" text-sm text-text-secondary">Free</p>
            <p className=" text-2xl font-bold text-text-primary">{features.length - getPremiumCount()}</p>
          </div>
          <div className="w-10 h-10 bg-text-primary flex items-center justify-center">
            <span className="text-text-white text-lg">🆓</span>
          </div>
        </div>
      </div>
    </div>
  );
}