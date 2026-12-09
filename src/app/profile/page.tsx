"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '../../store/userStore';

export default function ProfileRedirectPage() {
  const router = useRouter();
  const { user } = useUserStore();

  useEffect(() => {
    if (user?.username) {
      // Redirect to the dynamic profile route
      router.replace(`/${user.username}`);
    } else {
      // If no user, redirect to home
      router.replace('/');
    }
  }, [user, router]);

  // Show loading while redirecting
  return (
    <div className="bg-background-primary-default">
      <section className="px-[5%] py-16">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-3 h-3 bg-text-primary animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-3 h-3 bg-text-primary animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-3 h-3 bg-text-primary animate-bounce"></div>
          </div>
          <h1 className=" text-4xl font-bold text-text-primary mb-4">
            Redirecting...
          </h1>
          <p className=" text-xl text-text-secondary">Taking you to your profile.</p>
        </div>
      </section>
    </div>
  );
}