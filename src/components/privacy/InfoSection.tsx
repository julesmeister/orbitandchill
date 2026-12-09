/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';

interface InfoSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export default function InfoSection({ title, children, className = '' }: InfoSectionProps) {
  return (
    <section className={`bg-background-primary-default border border-separator-border p-8 ${className}`}>
      <h2 className=" text-2xl font-bold text-text-primary mb-6">{title}</h2>
      {children}
    </section>
  );
}