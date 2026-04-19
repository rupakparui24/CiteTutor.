"use client";

import { useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import type { DocumentDetail, DocumentItem } from "@/types/api";

export default function ExplorerPage() {
  const { token, ready } = useAuth();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selected, setSelected] = useState<DocumentDetail | null>(null);

  useEffect(() => {
    if (!ready || !token) return;
    api.listDocuments(token).then(setDocuments).catch(() => null);
  }, [ready, token]);

  return (
    <AppShell>
      <div className="grid gap-4 xl:grid-cols-[320px_1fr]">
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-foreground">Indexed documents</h2>
          </CardHeader>
          <CardContent className="space-y-2">
            {!documents.length && (
              <EmptyState title="No indexed files" description="Upload a document to explore its chunks here." />
            )}
            {documents.map((document) => (
              <button
                type="button"
                key={document.id}
                onClick={async () => token && setSelected(await api.getDocument(token, document.id))}
                className="w-full rounded-2xl border border-border px-4 py-3 text-left hover:bg-muted"
              >
                <p className="font-semibold text-foreground">{document.title}</p>
                <p className="text-sm text-slate-600">{document.chunk_count} chunks</p>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-foreground">Chunk preview</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {!selected && <p className="text-sm text-slate-600">Choose a document to inspect the indexed evidence.</p>}
            {selected?.chunks_preview.map((chunk) => (
              <div key={chunk.id} className="rounded-3xl border border-border p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                  Chunk {chunk.chunk_index}
                  {chunk.page_number ? ` • Page ${chunk.page_number}` : ""}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-700">{chunk.snippet}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
