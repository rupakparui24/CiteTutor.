from pydantic import BaseModel, Field

from app.schemas.document import CitationRead


class TutorRequest(BaseModel):
    prompt: str = Field(min_length=3, max_length=4000)
    document_ids: list[int] | None = None
    depth: str = Field(default="simple", pattern="^(simple|deep)$")


class TutorResponse(BaseModel):
    answer_text: str
    citations: list[CitationRead]


class QuizItem(BaseModel):
    question: str
    answer: str
    difficulty: str


class FlashcardItem(BaseModel):
    front: str
    back: str


class QuizResponse(BaseModel):
    answer_text: str
    citations: list[CitationRead]
    items: list[QuizItem]


class FlashcardResponse(BaseModel):
    answer_text: str
    citations: list[CitationRead]
    items: list[FlashcardItem]
