from app.rag.chunking import chunk_pages


def test_chunking_preserves_page_numbers():
    pages = [{"page_number": 2, "text": "A" * 1200}]
    chunks = chunk_pages(pages, chunk_size=400, chunk_overlap=100)
    assert len(chunks) >= 3
    assert all(chunk.page_number == 2 for chunk in chunks)
