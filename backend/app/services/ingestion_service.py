from pathlib import Path

import numpy as np
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.document import Document, DocumentChunk
from app.rag.chunking import chunk_pages
from app.rag.extractors import extract_document
from app.rag.faiss_store import FaissStore
from app.services.embedding_service import embedding_service


class IngestionService:
    """Extracts text, chunks it, embeds it, and updates SQLite plus FAISS."""

    def _get_index_path(self, user_id: int) -> Path:
        return settings.index_dir / f"user-{user_id}.faiss"

    def _remove_existing_vectors(self, db: Session, document: Document) -> None:
        vector_ids = db.scalars(
            select(DocumentChunk.faiss_vector_id).where(DocumentChunk.document_id == document.id)
        ).all()
        if not vector_ids:
            return
        store = FaissStore(self._get_index_path(document.owner_id))
        index = store.load_or_create()
        index.remove_ids(FaissStore.to_ids(list(vector_ids)))
        store.save(index)

    def _mark_failed(self, db: Session, document_id: int, message: str) -> None:
        db.rollback()
        document = db.get(Document, document_id)
        if not document:
            return
        document.status = "failed"
        document.chunk_count = 0
        document.summary = f"Indexing failed: {message}"
        db.add(document)
        db.commit()

    def ingest_document(self, db: Session, document: Document) -> Document:
        try:
            pages = extract_document(Path(document.file_path), document.file_type)
            document.total_pages = max((item["page_number"] or 0 for item in pages), default=None)
            chunks = chunk_pages(pages, settings.chunk_size, settings.chunk_overlap)

            self._remove_existing_vectors(db, document)
            db.execute(delete(DocumentChunk).where(DocumentChunk.document_id == document.id))
            db.flush()

            if not chunks:
                document.status = "empty"
                document.chunk_count = 0
                db.add(document)
                db.commit()
                db.refresh(document)
                return document

            embeddings = embedding_service.embed_texts([chunk.content for chunk in chunks])
            dimension = len(embeddings[0])
            store = FaissStore(self._get_index_path(document.owner_id), dimension)
            index = store.load_or_create()

            start_id = db.scalar(select(func.max(DocumentChunk.faiss_vector_id))) or 0
            vector_ids = list(range(start_id + 1, start_id + 1 + len(chunks)))
            index.add_with_ids(FaissStore.normalize(embeddings), np.array(vector_ids, dtype="int64"))
            store.save(index)

            for chunk, vector_id in zip(chunks, vector_ids, strict=False):
                db.add(
                    DocumentChunk(
                        document_id=document.id,
                        chunk_index=chunk.chunk_index,
                        page_number=chunk.page_number,
                        content=chunk.content,
                        snippet=chunk.snippet,
                        token_estimate=chunk.token_estimate,
                        faiss_vector_id=vector_id,
                    )
                )

            document.status = "indexed"
            document.chunk_count = len(chunks)
            document.summary = chunks[0].snippet if chunks else None
            db.add(document)
            db.commit()
            db.refresh(document)
            return document
        except Exception as exc:
            self._mark_failed(db, document.id, str(exc))
            raise

    def rebuild_all_indexes(self, db: Session) -> int:
        count = 0
        documents = db.scalars(select(Document)).all()
        for document in documents:
            self.ingest_document(db, document)
            count += 1
        return count


ingestion_service = IngestionService()
