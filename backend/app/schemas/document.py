from datetime import datetime

from pydantic import BaseModel


class CitationRead(BaseModel):
    document_title: str
    page_number: int | None = None
    chunk_id: int
    snippet: str

    model_config = {"from_attributes": True}


class DocumentRead(BaseModel):
    id: int
    title: str
    original_filename: str
    file_type: str
    status: str
    summary: str | None = None
    total_pages: int | None = None
    chunk_count: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class DocumentDetail(DocumentRead):
    chunks_preview: list[dict[str, str | int | None]]


class DocumentListResponse(BaseModel):
    items: list[DocumentRead]


class ReindexResponse(BaseModel):
    document: DocumentRead
    message: str
