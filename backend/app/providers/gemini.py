import json
from collections.abc import Sequence

from google import genai
from google.genai.errors import ClientError

from app.core.config import settings
from app.providers.base import EmbeddingProvider, GenerationProvider


class GeminiProvider(EmbeddingProvider, GenerationProvider):
    """Thin Gemini adapter used by embedding and answer-generation services."""

    def __init__(self) -> None:
        if not settings.gemini_api_key:
            raise RuntimeError("GEMINI_API_KEY is not configured")
        self.client = genai.Client(api_key=settings.gemini_api_key)

    def embed_texts(self, texts: list[str]) -> list[list[float]]:
        if not texts:
            return []
        model_name = settings.gemini_embed_model
        try:
            response = self.client.models.embed_content(
                model=model_name,
                contents=texts,
            )
        except ClientError as exc:
            # Google deprecated older embedding defaults; transparently retry the
            # stable replacement so existing .env files keep working.
            if model_name == "text-embedding-004" and exc.status_code == 404:
                response = self.client.models.embed_content(
                    model="gemini-embedding-001",
                    contents=texts,
                )
            else:
                raise
        embeddings: Sequence = response.embeddings or []
        return [list(item.values) for item in embeddings]

    def embed_query(self, text: str) -> list[float]:
        return self.embed_texts([text])[0]

    def generate_text(self, prompt: str, response_format: str = "text") -> str:
        response = self.client.models.generate_content(
            model=settings.gemini_chat_model,
            contents=prompt,
        )
        text = response.text or ""
        if response_format == "json":
            try:
                json.loads(text)
                return text
            except json.JSONDecodeError:
                start = text.find("{")
                end = text.rfind("}")
                if start != -1 and end != -1 and end > start:
                    return text[start : end + 1]
        return text
