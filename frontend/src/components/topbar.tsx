"use client";

import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { User } from "@/types/api";

export function Topbar({ user, onLogout }: { user: User | null; onLogout: () => void }) {
  return (
    <div className="flex flex-col gap-4 rounded-[28px] border border-border bg-card/90 p-5 shadow-panel md:flex-row md:items-center md:justify-between">
      <div>
        <Badge>Lightweight Learning Assistant</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
          Study with evidence, not guesses.
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Upload your notes, retrieve grounded passages, and turn them into explanations, quizzes, and flashcards.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-muted px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Signed in</p>
          <p className="text-sm font-semibold text-foreground">{user?.name || "Guest"}</p>
        </div>
        <Button variant="outline" onClick={onLogout} className="gap-2">
          <LogOut size={16} />
          Logout
        </Button>
      </div>
    </div>
  );
}
