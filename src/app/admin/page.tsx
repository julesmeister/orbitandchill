"use client";

import { lazy, Suspense } from "react";
import { Spinner } from "@/components/base/spinner/spinner";

const AdminDashboard = lazy(() => import("@/components/admin/AdminDashboard"));

function AdminFallback() {
  return (
    <div className="flex min-h-[70dvh] items-center justify-center">
      <Spinner size="lg" aria-label="Loading admin dashboard" className="text-foreground-icon-secondary" />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminDashboard />
    </Suspense>
  );
}
