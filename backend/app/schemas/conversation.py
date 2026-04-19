from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.document import CitationRead


class ConversationCreate(BaseModel):
    title: str = Field(default="New conversation", min_length=2, max_length=255)


class QuestionRequest(BaseModel):
    question: str = Field(min_length=3, max_length=4000)
    mode: str = Field(default="qa", pattern="^(qa|simple|deep|summarize|quiz|flashcards)$")
    document_ids: list[int] | None = None


class MessageRead(BaseModel):
    id: int
    role: str
    mode: str
    content: str
    created_at: datetime
    citations: list[CitationRead] = []

    model_config = {"from_attributes": True}


class ConversationRead(BaseModel):
    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    messages: list[MessageRead] = []

    model_config = {"from_attributes": True}


class AnswerResponse(BaseModel):
    answer_text: str
    citations: list[CitationRead]
    conversation: ConversationRead
