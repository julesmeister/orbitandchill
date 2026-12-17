import React from 'react';
import { Breadcrumb, BreadcrumbItem } from "@/components/base/breadcrumb/breadcrumb";


interface BreadcrumbItem {
  name: string;
  href: string;
  position: number;
}

interface BlogBreadcrumbsProps {
  items: BreadcrumbItem[];
  currentPage: string;
}

export default function BlogBreadcrumbs({ items, currentPage }: BlogBreadcrumbsProps) {
  const allItems = [
    { name: 'Home', href: '/', position: 1 },
    { name: 'Blog', href: '/blog', position: 2 },
    ...items,
    { name: currentPage, href: '', position: items.length + 3 }
  ];

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": allItems.map((item) => ({
      "@type": "ListItem",
      "position": item.position,
      "name": item.name,
      "item": item.href ? `${process.env.NEXT_PUBLIC_BASE_URL || 'https://orbitandchill.com'}${item.href}` : undefined
    }))
  };

  return (
    <>
      {/* Breadcrumb Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      
      {/* Visual Breadcrumbs */}
      <Breadcrumb className="mb-4">
        {allItems.map((item) => <BreadcrumbItem key={item.position} href={item.href || undefined} current={!item.href}>{item.name}</BreadcrumbItem>)}
      </Breadcrumb>
    </>
  );
}