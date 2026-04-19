from google.genai.errors import ClientError

from app.services.provider_service import get_provider


class GenerationUnavailableError(RuntimeError):
    pass


class GenerationService:
    def generate(self, prompt: str, response_format: str = "text") -> str:
        try:
            return get_provider().generate_text(prompt, response_format=response_format)
        except ClientError as exc:
            status_code = getattr(exc, "status_code", None)
            status_text = str(getattr(exc, "status", "")).upper()
            message = str(exc)
            if status_code == 429 or "429" in message or "RESOURCE_EXHAUSTED" in status_text or "RESOURCE_EXHAUSTED" in message:
                raise GenerationUnavailableError(
                    "The Gemini API quota for text generation is exhausted right now. "
                    "Wait about a minute and try again, or use a different API key / paid quota."
                ) from exc
            raise GenerationUnavailableError("Text generation is temporarily unavailable.") from exc


generation_service = GenerationService()
