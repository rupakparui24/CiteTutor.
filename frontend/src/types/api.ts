export type User = {
  id: number;
  name: string;
  email: string;
  created_at: string;
};

export type TokenResponse = {
  access_token: string;
  token_type: string;
  user: User;
};

export type Citation = {
  document_title: string;
  page_number?: number | null;
  chunk_id: number;
  snippet: string;
};

export type DocumentItem = {
  id: number;
  title: string;
  original_filename: string;
  file_type: string;
  status: string;
  summary?: string | null;
  total_pages?: number | null;
  chunk_count: number;
  created_at: string;
  updated_at: string;
};

export type DocumentDetail = DocumentItem & {
  chunks_preview: {
    id: number;
    chunk_index: number;
    page_number?: number | null;
    snippet: string;
  }[];
};

export type Message = {
  id: number;
  role: "user" | "assistant";
  mode: string;
  content: string;
  created_at: string;
  citations: Citation[];
};

export type Conversation = {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  messages: Message[];
};

export type AnswerResponse = {
  answer_text: string;
  citations: Citation[];
  conversation: Conversation;
};

export type TutorResponse = {
  answer_text: string;
  citations: Citation[];
};

export type QuizItem = {
  question: string;
  answer: string;
  difficulty: string;
};

export type FlashcardItem = {
  front: string;
  back: string;
};

export type QuizResponse = TutorResponse & {
  items: QuizItem[];
};

export type FlashcardResponse = TutorResponse & {
  items: FlashcardItem[];
};

export type StatsResponse = {
  documents: number;
  chunks: number;
  conversations: number;
};
