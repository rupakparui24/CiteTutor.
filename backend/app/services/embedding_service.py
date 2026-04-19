from app.services.provider_service import get_provider


class EmbeddingService:
    def embed_texts(self, texts: list[str]) -> list[list[float]]:
        return get_provider().embed_texts(texts)

    def embed_query(self, text: str) -> list[float]:
        return get_provider().embed_query(text)


embedding_service = EmbeddingService()
