from pathlib import Path

import faiss
import numpy as np


class FaissStore:
    """Small helper around a persisted FAISS IndexFlatIP index."""

    def __init__(self, index_path: Path, dimension: int | None = None) -> None:
        self.index_path = index_path
        self.dimension = dimension

    def load_or_create(self) -> faiss.IndexIDMap:
        if self.index_path.exists():
            return faiss.read_index(str(self.index_path))
        if not self.dimension:
            raise ValueError("Dimension is required to create a new FAISS index")
        base = faiss.IndexFlatIP(self.dimension)
        return faiss.IndexIDMap(base)

    def save(self, index: faiss.IndexIDMap) -> None:
        self.index_path.parent.mkdir(parents=True, exist_ok=True)
        faiss.write_index(index, str(self.index_path))

    @staticmethod
    def normalize(vectors: list[list[float]]) -> np.ndarray:
        array = np.array(vectors, dtype="float32")
        faiss.normalize_L2(array)
        return array

    @staticmethod
    def to_ids(ids: list[int]) -> np.ndarray:
        return np.array(ids, dtype="int64")
