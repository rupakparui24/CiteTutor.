from functools import lru_cache

from app.providers.gemini import GeminiProvider


@lru_cache(maxsize=1)
def get_provider() -> GeminiProvider:
    return GeminiProvider()
