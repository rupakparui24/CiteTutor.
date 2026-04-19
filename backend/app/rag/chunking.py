from dataclasses import dataclass


@dataclass
class ChunkPayload:
    chunk_index: int
    content: str
    page_number: int | None
    snippet: str
    token_estimate: int


def chunk_pages(
    pages: list[dict[str, str | int | None]],
    chunk_size: int,
    chunk_overlap: int,
) -> list[ChunkPayload]:
    if chunk_size <= 0 or chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError("Invalid chunk configuration")

    chunks: list[ChunkPayload] = []
    chunk_index = 0
    stride = chunk_size - chunk_overlap

    for page in pages:
        page_text = str(page.get("text") or "").strip()
        if not page_text:
            continue
        page_number = page.get("page_number")
        start = 0
        while start < len(page_text):
            slice_text = page_text[start : start + chunk_size].strip()
            if len(slice_text) < max(60, chunk_size // 8) and chunks:
                break
            snippet = slice_text[:220]
            chunks.append(
                ChunkPayload(
                    chunk_index=chunk_index,
                    content=slice_text,
                    page_number=page_number if isinstance(page_number, int) else None,
                    snippet=snippet,
                    token_estimate=max(1, len(slice_text) // 4),
                )
            )
            chunk_index += 1
            if start + chunk_size >= len(page_text):
                break
            start += stride
    return chunks
