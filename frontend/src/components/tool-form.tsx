"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { Citation, DocumentItem, FlashcardResponse, QuizResponse, TutorResponse } from "@/types/api";
import { api } from "@/lib/api";

export function ToolForm({
  token,
  documents,
  onCitations,
}: {
  token: string;
  documents: DocumentItem[];
  onCitations: (citations: Citation[]) => void;
}) {
  const [tool, setTool] = useState<"explain" | "summarize" | "quiz" | "flashcards">("explain");
  const [depth, setDepth] = useState<"simple" | "deep">("simple");
  const [prompt, setPrompt] = useState("");
  const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
  const [output, setOutput] = useState<TutorResponse | QuizResponse | FlashcardResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const runTool = async () => {
    setLoading(true);
    try {
      const base = { prompt, document_ids: selectedDocs.length ? selectedDocs : undefined };
      const result =
        tool === "explain"
          ? await api.explain(token, { ...base, depth })
          : tool === "summarize"
            ? await api.summarize(token, base)
            : tool === "quiz"
              ? await api.quiz(token, base)
              : await api.flashcards(token, base);
      setOutput(result);
      onCitations(result.citations);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold text-foreground">Tutor tools</h2>
          <p className="mt-2 text-sm text-slate-600">Single-shot study workflows built on the same retrieval layer.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["explain", "summarize", "quiz", "flashcards"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTool(item as typeof tool)}
                className={`rounded-full border px-3 py-2 text-sm ${
                  tool === item ? "border-primary bg-teal-50 text-primary" : "border-border bg-card text-slate-600"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {tool === "explain" && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDepth("simple")}
                className={`rounded-full px-3 py-2 text-sm ${depth === "simple" ? "bg-foreground text-white" : "bg-muted"}`}
              >
                Simple
              </button>
              <button
                type="button"
                onClick={() => setDepth("deep")}
                className={`rounded-full px-3 py-2 text-sm ${depth === "deep" ? "bg-foreground text-white" : "bg-muted"}`}
              >
                Deep
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {documents.map((document) => {
              const active = selectedDocs.includes(document.id);
              return (
                <button
                  type="button"
                  key={document.id}
                  onClick={() =>
                    setSelectedDocs((prev) =>
                      active ? prev.filter((id) => id !== document.id) : [...prev, document.id]
                    )
                  }
                  className={`rounded-full border px-3 py-2 text-xs ${
                    active ? "border-primary bg-teal-50 text-primary" : "border-border bg-card text-slate-600"
                  }`}
                >
                  {document.title}
                </button>
              );
            })}
          </div>

          <Textarea
            placeholder="Prompt the tutor using your uploaded documents..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <Button onClick={runTool} disabled={loading || !prompt.trim()}>
            {loading ? "Running..." : `Run ${tool}`}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold text-foreground">Output</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          {!output && <p className="text-sm text-slate-600">Run a tool to see structured output here.</p>}
          {output && (
            <>
              <div className="rounded-3xl bg-stone-50 p-4 text-sm leading-6 text-slate-700">{output.answer_text}</div>
              {"items" in output && output.items.length > 0 && (
                <div className="space-y-3">
                  {output.items.map((item, index) => (
                    <div key={index} className="rounded-3xl border border-border p-4 text-sm text-slate-700">
                      {"question" in item ? (
                        <>
                          <p className="font-semibold text-foreground">{item.question}</p>
                          <p className="mt-2">{item.answer}</p>
                          <p className="mt-2 text-xs uppercase tracking-[0.16em] text-slate-500">{item.difficulty}</p>
                        </>
                      ) : (
                        <>
                          <p className="font-semibold text-foreground">{item.front}</p>
                          <p className="mt-2">{item.back}</p>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
