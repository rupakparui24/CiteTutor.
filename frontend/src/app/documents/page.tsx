"use client";

import { useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { DocumentList } from "@/components/document-list";
import { DocumentUpload } from "@/components/document-upload";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import type { DocumentDetail, DocumentItem } from "@/types/api";

export default function DocumentsPage() {
  const { token, ready } = useAuth();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selected, setSelected] = useState<DocumentDetail | null>(null);

  const load = async () => {
    if (!token) return;
    const items = await api.listDocuments(token);
    setDocuments(items);
  };

  useEffect(() => {
    if (!ready || !token) return;
    load();
  }, [ready, token]);

  return (
    <AppShell>
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          {token && <DocumentUpload token={token} onUploaded={load} />}
          {documents.length === 0 ? (
            <EmptyState
              title="Nothing uploaded"
              description="Add a study document to start building the local retrieval index."
            />
          ) : (
            token && (
              <DocumentList
                token={token}
                documents={documents}
                onRefresh={load}
                onSelect={async (id) => setSelected(await api.getDocument(token, id))}
              />
            )
          )}
        </div>
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-foreground">Document explorer</h2>
            <p className="mt-2 text-sm text-slate-600">Inspect chunk previews and page metadata.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {!selected && <p className="text-sm text-slate-600">Select a document to inspect indexed chunks.</p>}
            {selected && (
              <>
                <div className="rounded-3xl bg-stone-50 p-4">
                  <p className="text-lg font-semibold text-foreground">{selected.title}</p>
                  <p className="mt-2 text-sm text-slate-600">
                    {selected.chunk_count} chunks
                    {selected.total_pages ? ` • ${selected.total_pages} pages` : ""}
                  </p>
                </div>
                {selected.chunks_preview.map((chunk) => (
                  <div key={chunk.id} className="rounded-3xl border border-border p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                      Chunk {chunk.chunk_index}
                      {chunk.page_number ? ` • Page ${chunk.page_number}` : ""}
                    </p>
                    <p className="mt-2 text-sm text-slate-700">{chunk.snippet}</p>
                  </div>
                ))}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
