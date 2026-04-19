"use client";

import { useEffect, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { CitationPanel } from "@/components/citation-panel";
import { ToolForm } from "@/components/tool-form";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import type { Citation, DocumentItem } from "@/types/api";

export default function ToolsPage() {
  const { token, ready } = useAuth();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [citations, setCitations] = useState<Citation[]>([]);

  useEffect(() => {
    if (!ready || !token) return;
    api.listDocuments(token).then(setDocuments).catch(() => null);
  }, [ready, token]);

  return (
    <AppShell>
      <div className="grid gap-4 2xl:grid-cols-[1.3fr_0.7fr]">
        {token && <ToolForm token={token} documents={documents} onCitations={setCitations} />}
        <CitationPanel citations={citations} />
      </div>
    </AppShell>
  );
}
