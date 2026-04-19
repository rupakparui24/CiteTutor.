import type {
  AnswerResponse,
  Conversation,
  DocumentDetail,
  DocumentItem,
  FlashcardResponse,
  QuizResponse,
  StatsResponse,
  TokenResponse,
  TutorResponse,
  User,
} from "@/types/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    let detail = "Request failed";
    try {
      const payload = await response.json();
      detail = payload.detail || JSON.stringify(payload);
    } catch {
      detail = await response.text();
    }
    throw new Error(detail);
  }
  return response.json() as Promise<T>;
}

export const api = {
  signup: (payload: { name: string; email: string; password: string }) =>
    request<TokenResponse>("/auth/signup", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload: { email: string; password: string }) =>
    request<TokenResponse>("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  me: (token: string) => request<User>("/auth/me", {}, token),
  getStats: (token: string) => request<StatsResponse>("/stats", {}, token),
  listDocuments: async (token: string) =>
    (await request<{ items: DocumentItem[] }>("/documents", {}, token)).items,
  getDocument: (token: string, id: number) => request<DocumentDetail>(`/documents/${id}`, {}, token),
  uploadDocument: (token: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request<DocumentItem>("/documents/upload", { method: "POST", body: formData }, token);
  },
  deleteDocument: (token: string, id: number) =>
    request<{ message: string }>(`/documents/${id}`, { method: "DELETE" }, token),
  reindexDocument: (token: string, id: number) =>
    request<{ message: string; document: DocumentItem }>(`/documents/${id}/reindex`, { method: "POST" }, token),
  createConversation: (token: string, title: string) =>
    request<Conversation>("/conversations", { method: "POST", body: JSON.stringify({ title }) }, token),
  listConversations: (token: string) => request<Conversation[]>("/conversations", {}, token),
  getConversation: (token: string, id: number) => request<Conversation>(`/conversations/${id}`, {}, token),
  askQuestion: (
    token: string,
    id: number,
    payload: { question: string; mode: string; document_ids?: number[] }
  ) => request<AnswerResponse>(`/conversations/${id}/ask`, { method: "POST", body: JSON.stringify(payload) }, token),
  explain: (
    token: string,
    payload: { prompt: string; document_ids?: number[]; depth?: "simple" | "deep" }
  ) => request<TutorResponse>("/tutor/explain", { method: "POST", body: JSON.stringify(payload) }, token),
  summarize: (token: string, payload: { prompt: string; document_ids?: number[] }) =>
    request<TutorResponse>("/tutor/summarize", { method: "POST", body: JSON.stringify(payload) }, token),
  quiz: (token: string, payload: { prompt: string; document_ids?: number[] }) =>
    request<QuizResponse>("/tutor/quiz", { method: "POST", body: JSON.stringify(payload) }, token),
  flashcards: (token: string, payload: { prompt: string; document_ids?: number[] }) =>
    request<FlashcardResponse>("/tutor/flashcards", { method: "POST", body: JSON.stringify(payload) }, token),
};
