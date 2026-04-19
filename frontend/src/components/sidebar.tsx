"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, BrainCircuit, Files, LayoutDashboard, MessageSquare, PanelLeftClose } from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/documents", label: "Documents", icon: Files },
  { href: "/chat", label: "Chat", icon: MessageSquare },
  { href: "/tools", label: "Tutor Tools", icon: BrainCircuit },
  { href: "/explorer", label: "Explorer", icon: BookOpenText },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col rounded-[32px] border border-border bg-card/90 p-4 shadow-panel md:w-72">
      <div className="mb-6 flex items-center gap-3 px-3 py-4">
        <div className="rounded-2xl bg-primary p-3 text-white">
          <PanelLeftClose size={18} />
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">AI Tutor Bot</p>
          <p className="text-lg font-semibold text-foreground">Local RAG Studio</p>
        </div>
      </div>
      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
                active ? "bg-foreground text-white" : "text-slate-700 hover:bg-muted"
              )}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto rounded-3xl bg-gradient-to-br from-teal-50 to-amber-50 p-4">
        <p className="text-sm font-semibold text-foreground">Built for a weak laptop</p>
        <p className="mt-2 text-sm text-slate-600">
          SQLite, FAISS CPU, Gemini free tier, and a single FastAPI process keep the stack practical.
        </p>
      </div>
    </aside>
  );
}
