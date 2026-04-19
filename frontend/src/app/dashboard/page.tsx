"use client";

import { useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { StatsGrid } from "@/components/stats-grid";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import type { DocumentItem, StatsResponse } from "@/types/api";

export default function DashboardPage() {
  const { token, ready } = useAuth();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);

  useEffect(() => {
    if (!ready || !token) return;
    api.getStats(token).then(setStats).catch(() => null);
    api.listDocuments(token).then(setDocuments).catch(() => null);
  }, [token, ready]);

  return (
    <AppShell>
      <div className="space-y-4">
        <StatsGrid
          stats={[
            { label: "Documents", value: stats?.documents ?? "-", hint: "Uploaded study sources indexed locally." },
            { label: "Chunks", value: stats?.chunks ?? "-", hint: "Retrieval units stored in SQLite + FAISS." },
            { label: "Conversations", value: stats?.conversations ?? "-", hint: "Chat sessions tied to your account." },
          ]}
        />
        <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-foreground">Recent materials</h2>
            </CardHeader>
            <CardContent className="space-y-3">
              {documents.length === 0 ? (
                <EmptyState
                  title="No documents yet"
                  description="Visit the Documents page to upload PDFs, notes, or markdown files."
                />
              ) : (
                documents.slice(0, 4).map((document) => (
                  <div key={document.id} className="rounded-3xl border border-border p-4">
                    <p className="font-semibold text-foreground">{document.title}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {document.file_type.toUpperCase()} • {document.chunk_count} chunks • {document.status}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-foreground">How it stays lightweight</h2>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-slate-700">
              <p>Generation uses Gemini’s free developer tier instead of a paid hosted stack.</p>
              <p>Retrieval runs locally with FAISS CPU and a single SQLite database.</p>
              <p>No Redis, Docker, background workers, or local GPU models are required.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
