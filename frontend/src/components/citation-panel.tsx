import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Citation } from "@/types/api";

export function CitationPanel({ citations }: { citations: Citation[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <h2 className="text-xl font-semibold text-foreground">Sources</h2>
        <p className="mt-2 text-sm text-slate-600">Evidence used for the latest response.</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {!citations.length && (
          <p className="text-sm text-slate-600">No citations yet. Ask a grounded question to populate this panel.</p>
        )}
        {citations.map((citation) => (
          <div key={`${citation.chunk_id}-${citation.document_title}`} className="rounded-3xl border border-border p-4">
            <p className="text-sm font-semibold text-foreground">{citation.document_title}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-500">
              Chunk {citation.chunk_id}
              {citation.page_number ? ` • Page ${citation.page_number}` : ""}
            </p>
            <p className="mt-3 text-sm text-slate-700">{citation.snippet}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
