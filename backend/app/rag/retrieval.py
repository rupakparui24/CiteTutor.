from dataclasses import dataclass

from sqlalchemy import Select, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.document import DocumentChunk
from app.rag.faiss_store import FaissStore
from app.services.embedding_service import embedding_service


@dataclass
class RetrievedChunk:
    chunk_id: int
    document_id: int
    document_title: str
    page_number: int | None
    chunk_index: int
    content: str
    snippet: str
    score: float


def build_context(chunks: list[RetrievedChunk]) -> str:
    sections = []
    for item in chunks[: settings.max_context_chunks]:
        page = f"page {item.page_number}" if item.page_number else "page n/a"
        sections.append(
            f"[{item.chunk_id}] {item.document_title} ({page})\n{item.content}"
        )
    return "\n\n".join(sections)


def retrieve_relevant_chunks(
    db: Session,
    user_id: int,
    question: str,
    index_path,
    document_ids: list[int] | None = None,
    top_k: int | None = None,
) -> list[RetrievedChunk]:
    top_k = top_k or settings.retrieval_top_k
    query_embedding = embedding_service.embed_query(question)
    store = FaissStore(index_path=index_path)
    index = store.load_or_create()
    if index.ntotal == 0:
        return []

    vector = FaissStore.normalize([query_embedding])
    scores, ids = index.search(vector, top_k * 3)
    matched_ids = [int(item) for item in ids[0] if item != -1]
    if not matched_ids:
        return []

    stmt: Select[tuple[DocumentChunk]] = select(DocumentChunk).where(DocumentChunk.faiss_vector_id.in_(matched_ids))
    if document_ids:
        stmt = stmt.where(DocumentChunk.document_id.in_(document_ids))
    chunk_map = {chunk.faiss_vector_id: chunk for chunk in db.scalars(stmt).all()}

    results: list[RetrievedChunk] = []
    seen_pairs: set[tuple[int, int]] = set()
    for score, vector_id in zip(scores[0], ids[0], strict=False):
        if vector_id == -1 or int(vector_id) not in chunk_map:
            continue
        chunk = chunk_map[int(vector_id)]
        key = (chunk.document_id, chunk.chunk_index)
        if key in seen_pairs:
            continue
        seen_pairs.add(key)
        results.append(
            RetrievedChunk(
                chunk_id=chunk.id,
                document_id=chunk.document_id,
                document_title=chunk.document.title,
                page_number=chunk.page_number,
                chunk_index=chunk.chunk_index,
                content=chunk.content,
                snippet=chunk.snippet,
                score=float(score),
            )
        )
        if len(results) >= top_k:
            break
    return results
