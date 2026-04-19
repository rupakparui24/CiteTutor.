import re
import shutil
from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile


def safe_filename(name: str) -> str:
    clean = re.sub(r"[^a-zA-Z0-9._-]+", "-", name).strip("-")
    return clean or f"file-{uuid4().hex}"


def save_upload(upload_dir: Path, file: UploadFile) -> Path:
    upload_dir.mkdir(parents=True, exist_ok=True)
    target = upload_dir / f"{uuid4().hex}-{safe_filename(file.filename or 'document')}"
    with target.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return target


def delete_file(path: str | Path) -> None:
    try:
        Path(path).unlink(missing_ok=True)
    except OSError:
        pass
