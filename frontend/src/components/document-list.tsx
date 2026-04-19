"use client";

import { useState } from "react";
import { FileText, RefreshCcw, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { DocumentItem } from "@/types/api";
import { api } from "@/lib/api";

export function DocumentList({
  token,
  documents,
  onRefresh,
  onSelect,
}: {
  token: string;
  documents: DocumentItem[];
  onRefresh: () => void;
  onSelect: (id: number) => void;
}) {
  const [busyId, setBusyId] = useState<number | null>(null);

  const run = async (action: "delete" | "reindex", id: number) => {
    setBusyId(id);
    try {
      if (action === "delete") await api.deleteDocument(token, id);
      if (action === "reindex") await api.reindexDocument(token, id);
      onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {documents.map((document) => (
        <Card key={document.id} className="overflow-hidden">
          <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-muted p-3 text-foreground">
                <FileText size={18} />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-semibold text-foreground">{document.title}</h3>
                  <Badge>{document.status}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-600">{document.original_filename}</p>
                <p className="mt-2 text-sm text-slate-600">
                  {document.chunk_count} chunks
                  {document.total_pages ? ` • ${document.total_pages} pages` : ""}
                  {document.summary ? ` • ${document.summary}` : ""}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => onSelect(document.id)} disabled={document.status !== "indexed"}>
                Inspect
              </Button>
              <Button
                variant="outline"
                onClick={() => run("reindex", document.id)}
                disabled={busyId === document.id}
                className="gap-2"
              >
                <RefreshCcw size={16} />
                Reindex
              </Button>
              <Button
                variant="ghost"
                onClick={() => run("delete", document.id)}
                disabled={busyId === document.id}
                className="gap-2 text-red-600 hover:bg-red-50"
              >
                <Trash2 size={16} />
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
