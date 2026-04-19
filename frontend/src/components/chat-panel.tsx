"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { Citation, Conversation, DocumentItem } from "@/types/api";
import { api } from "@/lib/api";

const modes = [
  { value: "qa", label: "Normal QA" },
  { value: "simple", label: "Explain Simply" },
  { value: "deep", label: "Explain Deeply" },
  { value: "summarize", label: "Summarize" },
  { value: "quiz", label: "Quiz" },
  { value: "flashcards", label: "Flashcards" },
];

export function ChatPanel({
  token,
  documents,
  onCitations,
}: {
  token: string;
  documents: DocumentItem[];
  onCitations: (citations: Citation[]) => void;
}) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState("qa");
  const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const indexedDocuments = documents.filter((document) => document.status === "indexed" && document.chunk_count > 0);

  const loadConversations = async () => {
    const data = await api.listConversations(token);
    setConversations(data);
    if (!activeConversation && data.length) {
      const full = await api.getConversation(token, data[0].id);
      setActiveConversation(full);
    }
  };

  useEffect(() => {
    loadConversations();
  }, [token]);

  const createConversation = async () => {
    const conversation = await api.createConversation(token, "Study session");
    setConversations((prev) => [conversation, ...prev]);
    setActiveConversation(conversation);
  };

  const send = async () => {
    if (!question.trim()) return;
    let conversation = activeConversation;
    if (!conversation) {
      conversation = await api.createConversation(token, "Study session");
      setConversations((prev) => [conversation!, ...prev]);
      setActiveConversation(conversation);
    }

    setLoading(true);
    setError("");
    try {
      const result = await api.askQuestion(token, conversation.id, {
        question,
        mode,
        document_ids: selectedDocs.length ? selectedDocs : undefined,
      });
      setActiveConversation(result.conversation);
      setConversations((prev) =>
        prev.map((item) => (item.id === result.conversation.id ? result.conversation : item))
      );
      onCitations(result.citations);
      setQuestion("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[280px_1fr]">
      <Card className="h-fit">
        <CardHeader>
          <h2 className="text-xl font-semibold text-foreground">Sessions</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button className="w-full" onClick={createConversation}>
            New Conversation
          </Button>
          <div className="space-y-2">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={async () => setActiveConversation(await api.getConversation(token, conversation.id))}
                className="w-full rounded-2xl border border-border px-4 py-3 text-left text-sm hover:bg-muted"
              >
                <p className="font-semibold text-foreground">{conversation.title}</p>
                <p className="text-xs text-slate-500">{new Date(conversation.updated_at).toLocaleString()}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Grounded chat</h2>
              <p className="mt-2 text-sm text-slate-600">Every answer is constrained to retrieved document chunks.</p>
            </div>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm"
            >
              {modes.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {indexedDocuments.map((document) => {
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
          {indexedDocuments.length === 0 && (
            <p className="text-sm text-slate-600">Upload and index a document before starting grounded chat.</p>
          )}

          <div className="max-h-[420px] space-y-3 overflow-y-auto rounded-[28px] bg-stone-50 p-4">
            {!activeConversation?.messages?.length && (
              <p className="text-sm text-slate-600">
                Start with a question like “Explain Bayes theorem from my statistics notes.”
              </p>
            )}
            {activeConversation?.messages.map((message) => (
              <div
                key={message.id}
                className={`rounded-3xl p-4 text-sm ${
                  message.role === "assistant"
                    ? "mr-8 bg-card text-foreground"
                    : "ml-8 bg-foreground text-white"
                }`}
              >
                <p className="mb-2 text-xs uppercase tracking-[0.16em] opacity-70">
                  {message.role} • {message.mode}
                </p>
                <p className="whitespace-pre-wrap leading-6">{message.content}</p>
              </div>
            ))}
          </div>
          <Textarea
            placeholder="Ask a question grounded in your uploaded notes..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button onClick={send} disabled={loading || indexedDocuments.length === 0}>
            {loading ? "Thinking..." : "Send question"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
