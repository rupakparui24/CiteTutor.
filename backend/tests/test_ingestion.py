from pathlib import Path

from app.rag.extractors import extract_txt, normalize_text


def test_normalize_text():
    assert normalize_text("hello \n  world") == "hello world"


def test_extract_txt(tmp_path: Path):
    file_path = tmp_path / "notes.txt"
    file_path.write_text("Linear algebra\n\nVectors", encoding="utf-8")
    pages = extract_txt(file_path)
    assert len(pages) == 1
    assert "Linear algebra" in pages[0]["text"]
