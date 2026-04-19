"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { api } from "@/lib/api";

export function DocumentUpload({
  token,
  onUploaded,
}: {
  token: string;
  onUploaded: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");

  const submit = async () => {
    if (!file) return;
    setStatus("Uploading and indexing...");
    try {
      await api.uploadDocument(token, file);
      setFile(null);
      setStatus("Document indexed successfully.");
      onUploaded();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed");
    }
  };

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-foreground">Upload study material</h2>
        <p className="mt-2 text-sm text-slate-600">PDF, TXT, DOCX, and Markdown are supported.</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <input
          type="file"
          accept=".pdf,.txt,.docx,.md,.markdown"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-slate-700"
        />
        <Button onClick={submit} disabled={!file}>
          Upload and Index
        </Button>
        {status && <p className="text-sm text-slate-600">{status}</p>}
      </CardContent>
    </Card>
  );
}
