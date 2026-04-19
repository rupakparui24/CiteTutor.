from app.rag.retrieval import build_context, RetrievedChunk


def test_build_context_includes_chunk_metadata():
    chunks = [
        RetrievedChunk(
            chunk_id=7,
            document_id=1,
            document_title="Biology Notes",
            page_number=3,
            chunk_index=0,
            content="Cells are the basic unit of life.",
            snippet="Cells are the basic unit of life.",
            score=0.9,
        )
    ]
    context = build_context(chunks)
    assert "[7]" in context
    assert "Biology Notes" in context
