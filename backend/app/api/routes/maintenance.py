from sqlalchemy import func, select
from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.conversation import Conversation
from app.models.document import Document, DocumentChunk
from app.models.user import User
from app.services.ingestion_service import ingestion_service

router = APIRouter(tags=["maintenance"])


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/stats")
def stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict[str, int]:
    document_count = db.scalar(select(func.count(Document.id)).where(Document.owner_id == current_user.id)) or 0
    chunk_count = (
        db.scalar(
            select(func.count(DocumentChunk.id))
            .join(Document, Document.id == DocumentChunk.document_id)
            .where(Document.owner_id == current_user.id)
        )
        or 0
    )
    conversation_count = (
        db.scalar(select(func.count(Conversation.id)).where(Conversation.user_id == current_user.id)) or 0
    )
    return {
        "documents": int(document_count),
        "chunks": int(chunk_count),
        "conversations": int(conversation_count),
    }


@router.post("/admin/reindex-all")
def reindex_all(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict[str, int]:
    count = ingestion_service.rebuild_all_indexes(db)
    return {"reindexed_documents": count}
