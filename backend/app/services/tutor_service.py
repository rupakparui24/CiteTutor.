import json

from sqlalchemy.orm import Session

from app.models.flashcard_set import FlashcardSet
from app.models.quiz_set import QuizSet
from app.models.user import User
from app.schemas.tutor import FlashcardItem, FlashcardResponse, QuizItem, QuizResponse, TutorResponse
from app.services.conversation_service import FALLBACK_PHRASE
from app.services.generation_service import GenerationUnavailableError, generation_service
from app.rag.retrieval import build_context, retrieve_relevant_chunks
from app.core.config import settings

GENERATION_UNAVAILABLE_MESSAGE = (
    "I found relevant document evidence, but answer generation is temporarily unavailable because the Gemini quota is exhausted."
)


class TutorService:
    """One-shot tutor utilities using the same retrieval and citation rules as chat."""

    def _retrieve(self, db: Session, user: User, prompt: str, document_ids: list[int] | None):
        chunks = retrieve_relevant_chunks(
            db=db,
            user_id=user.id,
            question=prompt,
            index_path=settings.index_dir / f"user-{user.id}.faiss",
            document_ids=document_ids,
        )
        context = build_context(chunks) if chunks else ""
        return chunks, context

    def explain(self, db: Session, user: User, prompt: str, document_ids: list[int] | None, depth: str) -> TutorResponse:
        chunks, context = self._retrieve(db, user, prompt, document_ids)
        if not chunks:
            return TutorResponse(answer_text=FALLBACK_PHRASE, citations=[])
        instruction = "Explain simply." if depth == "simple" else "Explain deeply with intuition."
        try:
            answer = generation_service.generate(
                f"{instruction}\nUse only the context below and cite chunk ids inline.\n\nQuestion: {prompt}\n\n{context}"
            )
        except GenerationUnavailableError as exc:
            answer = f"{GENERATION_UNAVAILABLE_MESSAGE}\n\n{exc}"
        citations = [
            {
                "document_title": chunk.document_title,
                "page_number": chunk.page_number,
                "chunk_id": chunk.chunk_id,
                "snippet": chunk.snippet,
            }
            for chunk in chunks[: settings.max_context_chunks]
        ]
        return TutorResponse(answer_text=answer or FALLBACK_PHRASE, citations=citations)

    def summarize(self, db: Session, user: User, prompt: str, document_ids: list[int] | None) -> TutorResponse:
        return self.explain(db, user, prompt, document_ids, depth="deep")

    def quiz(self, db: Session, user: User, prompt: str, document_ids: list[int] | None) -> QuizResponse:
        chunks, context = self._retrieve(db, user, prompt, document_ids)
        if not chunks:
            return QuizResponse(answer_text=FALLBACK_PHRASE, citations=[], items=[])
        try:
            raw = generation_service.generate(
                (
                    "Use only the provided context. Return JSON with keys answer_text and items. "
                    "items must be an array of objects with question, answer, difficulty.\n\n"
                    f"Prompt: {prompt}\n\nContext:\n{context}"
                ),
                response_format="json",
            )
        except GenerationUnavailableError as exc:
            return QuizResponse(
                answer_text=f"{GENERATION_UNAVAILABLE_MESSAGE}\n\n{exc}",
                citations=[
                    {
                        "document_title": chunk.document_title,
                        "page_number": chunk.page_number,
                        "chunk_id": chunk.chunk_id,
                        "snippet": chunk.snippet,
                    }
                    for chunk in chunks[: settings.max_context_chunks]
                ],
                items=[],
            )
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            data = {"answer_text": raw, "items": []}
        quiz = QuizSet(user_id=user.id, prompt=prompt, content_json=json.dumps(data))
        db.add(quiz)
        db.commit()
        return QuizResponse(
            answer_text=data.get("answer_text", FALLBACK_PHRASE),
            citations=[
                {
                    "document_title": chunk.document_title,
                    "page_number": chunk.page_number,
                    "chunk_id": chunk.chunk_id,
                    "snippet": chunk.snippet,
                }
                for chunk in chunks[: settings.max_context_chunks]
            ],
            items=[QuizItem(**item) for item in data.get("items", [])],
        )

    def flashcards(self, db: Session, user: User, prompt: str, document_ids: list[int] | None) -> FlashcardResponse:
        chunks, context = self._retrieve(db, user, prompt, document_ids)
        if not chunks:
            return FlashcardResponse(answer_text=FALLBACK_PHRASE, citations=[], items=[])
        try:
            raw = generation_service.generate(
                (
                    "Use only the provided context. Return JSON with keys answer_text and items. "
                    "items must be an array of objects with front and back.\n\n"
                    f"Prompt: {prompt}\n\nContext:\n{context}"
                ),
                response_format="json",
            )
        except GenerationUnavailableError as exc:
            return FlashcardResponse(
                answer_text=f"{GENERATION_UNAVAILABLE_MESSAGE}\n\n{exc}",
                citations=[
                    {
                        "document_title": chunk.document_title,
                        "page_number": chunk.page_number,
                        "chunk_id": chunk.chunk_id,
                        "snippet": chunk.snippet,
                    }
                    for chunk in chunks[: settings.max_context_chunks]
                ],
                items=[],
            )
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            data = {"answer_text": raw, "items": []}
        cards = FlashcardSet(user_id=user.id, prompt=prompt, content_json=json.dumps(data))
        db.add(cards)
        db.commit()
        return FlashcardResponse(
            answer_text=data.get("answer_text", FALLBACK_PHRASE),
            citations=[
                {
                    "document_title": chunk.document_title,
                    "page_number": chunk.page_number,
                    "chunk_id": chunk.chunk_id,
                    "snippet": chunk.snippet,
                }
                for chunk in chunks[: settings.max_context_chunks]
            ],
            items=[FlashcardItem(**item) for item in data.get("items", [])],
        )


tutor_service = TutorService()
