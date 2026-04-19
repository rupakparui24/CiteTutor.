from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.models.citation import Citation
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.user import User
from app.rag.retrieval import build_context, retrieve_relevant_chunks
from app.schemas.conversation import ConversationCreate, QuestionRequest
from app.services.generation_service import GenerationUnavailableError, generation_service

FALLBACK_PHRASE = "I could not find enough evidence in the uploaded documents."
QUOTA_FALLBACK_PREFIX = (
    "I found relevant document evidence, but answer generation is temporarily unavailable because the Gemini quota is exhausted."
)


class ConversationService:
    """Conversation orchestration around retrieved evidence and tutor prompting."""

    def _build_prompt(self, mode: str, question: str, context: str) -> str:
        mode_guidance = {
            "qa": "Answer as a tutor, concise but accurate.",
            "simple": "Explain simply for a beginner using plain language.",
            "deep": "Explain deeply, add intuition and key caveats.",
            "summarize": "Summarize the topic from the evidence only.",
            "quiz": "Generate a short answer followed by 3 quiz questions.",
            "flashcards": "Generate a short answer followed by 5 flashcards in Q/A style.",
        }[mode]
        return (
            "You are AI Tutor Bot, a document-grounded study assistant.\n"
            "Rules:\n"
            "- Use only the retrieved context.\n"
            "- Cite supporting chunks inline as [chunk_id].\n"
            "- Never fabricate sources.\n"
            f"- If the evidence is weak, reply exactly with: {FALLBACK_PHRASE}\n"
            f"- Tutor mode: {mode_guidance}\n\n"
            f"Question: {question}\n\n"
            f"Retrieved context:\n{context}"
        )

    def create_conversation(self, db: Session, user: User, payload: ConversationCreate) -> Conversation:
        conversation = Conversation(user_id=user.id, title=payload.title)
        db.add(conversation)
        db.commit()
        db.refresh(conversation)
        return conversation

    def list_conversations(self, db: Session, user_id: int) -> list[Conversation]:
        stmt = select(Conversation).where(Conversation.user_id == user_id).order_by(Conversation.updated_at.desc())
        return list(db.scalars(stmt).all())

    def get_conversation(self, db: Session, user_id: int, conversation_id: int) -> Conversation:
        stmt = (
            select(Conversation)
            .options(selectinload(Conversation.messages).selectinload(Message.citations))
            .where(Conversation.user_id == user_id, Conversation.id == conversation_id)
        )
        conversation = db.scalar(stmt)
        if not conversation:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")
        return conversation

    def ask(self, db: Session, user: User, conversation_id: int, payload: QuestionRequest) -> dict:
        conversation = self.get_conversation(db, user.id, conversation_id)
        user_message = Message(conversation_id=conversation.id, role="user", mode=payload.mode, content=payload.question)
        db.add(user_message)
        db.commit()

        chunks = retrieve_relevant_chunks(
            db=db,
            user_id=user.id,
            question=payload.question,
            index_path=settings.index_dir / f"user-{user.id}.faiss",
            document_ids=payload.document_ids,
        )
        if not chunks:
            answer_text = FALLBACK_PHRASE
        else:
            prompt = self._build_prompt(payload.mode, payload.question, build_context(chunks))
            try:
                answer_text = generation_service.generate(prompt)
                if not answer_text.strip():
                    answer_text = FALLBACK_PHRASE
            except GenerationUnavailableError as exc:
                answer_text = f"{QUOTA_FALLBACK_PREFIX}\n\n{exc}"

        assistant_message = Message(
            conversation_id=conversation.id,
            role="assistant",
            mode=payload.mode,
            content=answer_text,
        )
        db.add(assistant_message)
        db.commit()
        db.refresh(assistant_message)

        citation_items = []
        for item in chunks[: settings.max_context_chunks]:
            citation = Citation(
                message_id=assistant_message.id,
                chunk_id=item.chunk_id,
                document_title=item.document_title,
                page_number=item.page_number,
                snippet=item.snippet,
            )
            db.add(citation)
            citation_items.append(citation)
        db.commit()

        refreshed = self.get_conversation(db, user.id, conversation.id)
        return {
            "answer_text": answer_text,
            "citations": citation_items,
            "conversation": refreshed,
        }


conversation_service = ConversationService()
