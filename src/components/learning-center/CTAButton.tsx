/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import Link from 'next/link';

interface CTAButtonProps {
  href: string;
  text: string;
  variant?: 'primary' | 'secondary';
  icon?: React.ReactNode;
  className?: string;
}

export default function CTAButton({
  href,
  text,
  variant = 'primary',
  icon,
  className = ''
}: CTAButtonProps) {
  const baseClasses = "inline-flex items-center gap-3 px-8 py-4 font-semibold border border-separator-border transition-all duration-300";
  
  const variantClasses = {
    primary: "bg-text-primary text-text-white",
    secondary: "bg-transparent text-text-primary hover:bg-accent-600 hover:text-text-white"
  };

  return (
    <Link
      href={href}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
    >
      <span>{text}</span>
      {icon}
    </Link>
  );
}