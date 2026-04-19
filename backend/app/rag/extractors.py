from pathlib import Path

from docx import Document as DocxDocument
from pypdf import PdfReader


def normalize_text(text: str) -> str:
    return " ".join(text.replace("\x00", " ").split())


def extract_pdf(path: Path) -> list[dict[str, str | int | None]]:
    pages: list[dict[str, str | int | None]] = []
    reader = PdfReader(str(path))
    for index, page in enumerate(reader.pages, start=1):
        text = normalize_text(page.extract_text() or "")
        if text:
            pages.append({"page_number": index, "text": text})
    return pages


def extract_txt(path: Path) -> list[dict[str, str | int | None]]:
    text = normalize_text(path.read_text(encoding="utf-8", errors="ignore"))
    return [{"page_number": None, "text": text}] if text else []


def extract_markdown(path: Path) -> list[dict[str, str | int | None]]:
    return extract_txt(path)


def extract_docx(path: Path) -> list[dict[str, str | int | None]]:
    doc = DocxDocument(str(path))
    text = normalize_text("\n".join(paragraph.text for paragraph in doc.paragraphs))
    return [{"page_number": None, "text": text}] if text else []


def extract_document(path: Path, file_type: str) -> list[dict[str, str | int | None]]:
    file_type = file_type.lower()
    if file_type == "pdf":
        return extract_pdf(path)
    if file_type == "txt":
        return extract_txt(path)
    if file_type in {"md", "markdown"}:
        return extract_markdown(path)
    if file_type == "docx":
        return extract_docx(path)
    raise ValueError(f"Unsupported file type: {file_type}")
