from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.models.document import Document
from app.models.user import User
from app.schemas.document import DocumentDetail
from app.services.ingestion_service import ingestion_service
from app.utils.files import delete_file, save_upload

SUPPORTED_TYPES = {"pdf", "txt", "docx", "md", "markdown"}


class DocumentService:
    """Manages document metadata, storage, and ingestion lifecycle."""

    def create_document(self, db: Session, owner: User, file: UploadFile) -> Document:
        extension = (Path(file.filename or "").suffix or "").lower().lstrip(".")
        if extension not in SUPPORTED_TYPES:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported file type")

        stored_path = save_upload(settings.upload_dir, file)
        document = Document(
            owner_id=owner.id,
            title=Path(file.filename or "Document").stem,
            original_filename=file.filename or stored_path.name,
            file_path=str(stored_path),
            file_type=extension,
            status="processing",
        )
        db.add(document)
        db.commit()
        db.refresh(document)
        return ingestion_service.ingest_document(db, document)

    def list_documents(self, db: Session, owner_id: int) -> list[Document]:
        stmt = select(Document).where(Document.owner_id == owner_id).order_by(Document.updated_at.desc())
        return list(db.scalars(stmt).all())

    def get_document(self, db: Session, owner_id: int, document_id: int) -> Document:
        stmt = (
            select(Document)
            .options(selectinload(Document.chunks))
            .where(Document.owner_id == owner_id, Document.id == document_id)
        )
        document = db.scalar(stmt)
        if not document:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
        return document

    def get_document_detail(self, db: Session, owner_id: int, document_id: int) -> DocumentDetail:
        document = self.get_document(db, owner_id, document_id)
        preview = [
            {
                "id": chunk.id,
                "chunk_index": chunk.chunk_index,
                "page_number": chunk.page_number,
                "snippet": chunk.snippet,
            }
            for chunk in document.chunks[:8]
        ]
        return DocumentDetail.model_validate({**document.__dict__, "chunks_preview": preview})

    def delete_document(self, db: Session, owner_id: int, document_id: int) -> None:
        document = self.get_document(db, owner_id, document_id)
        ingestion_service._remove_existing_vectors(db, document)
        delete_file(document.file_path)
        db.execute(delete(Document).where(Document.id == document.id))
        db.commit()

    def reindex_document(self, db: Session, owner_id: int, document_id: int) -> Document:
        document = self.get_document(db, owner_id, document_id)
        document.status = "processing"
        db.add(document)
        db.commit()
        db.refresh(document)
        return ingestion_service.ingest_document(db, document)


document_service = DocumentService()
