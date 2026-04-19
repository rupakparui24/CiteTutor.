"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { useAuth } from "@/hooks/use-auth";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, ready, token, logout } = useAuth();

  useEffect(() => {
    if (ready && !token) router.replace("/auth");
  }, [ready, token, router]);

  if (!ready || !token) {
    return <div className="p-10 text-sm text-slate-600">Loading workspace...</div>;
  }

  return (
    <main className="min-h-screen bg-grain p-4 md:p-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row">
        <Sidebar />
        <section className="flex-1 space-y-4">
          <Topbar user={user} onLogout={() => { logout(); router.replace("/auth"); }} />
          {children}
        </section>
      </div>
    </main>
  );
}
