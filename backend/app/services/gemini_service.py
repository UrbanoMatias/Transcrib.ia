"""
Legacy standalone Gemini Service implementation.
(Currently superseded by the generic llm_factory, Kept for retrocompatibility and explicit tests).
"""

from google import genai
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

class GeminiService:
    """
    Direct service for interacting with Google GenAI.
    """
    def __init__(self):
        api_key = settings.GOOGLE_API_KEY
        if api_key:
            logger.info("Configuring Google GenAI Client...")
            self.client = genai.Client(api_key=api_key)
            logger.info("Gemini Client configured successfully.")
        else:
            logger.warning("GOOGLE_API_KEY not found in the environment configurations.")
            self.client = None

    def format_transcription(self, text: str) -> str:
        """
        Sends raw text to Gemini to apply proper spelling, grammar, and markdown formatting.
        """
        if not self.client:
            return "Error: Google API Key was not found in the configuration context."

        prompt = f"""
        Act as an expert transcription assistant. Your task is to take the following audio transcription and format it to be readable and highly professional.
        
        IMPORTANT: YOUR OUTPUT MUST BE IN SPANISH.
        
        INSTRUCTIONS:
        1. Fix punctuation and grammar in Spanish without altering the original meaning.
        2. Break the text into coherent paragraphs.
        3. Identify and structure:
           - **Contexto/Resumen**: What is the audio about?
           - **Reglas o Información Clave**: If any conditions, rules, or vital data are mentioned.
           - **Pasos a Seguir / Tareas**: If things to do are mentioned, create a list.
           - **Conclusión**: A brief wrap-up of what was requested.
        
        TEXT TO PROCESS:
        "{text}"
        
        OUTPUT FORMAT (Use Markdown in Spanish):
        Use headers, bold text, and lists for a premium look. Do not add introductions like "Aquí tienes el texto," go straight to the formatted content.
        """
        
        try:
            logger.info("Sending text to Gemini inference endpoint (via google-genai)...")
            response = self.client.models.generate_content(
                model="gemini-flash-latest", 
                contents=prompt
            )
            logger.info("Gemini response received successfully.")
            return response.text
        except Exception as e:
            logger.error(f"Failed to process content with Gemini: {e}")
            return f"Error processing with Gemini: {str(e)}"

# Dependency injection helper
_instance = None

def get_gemini_service() -> GeminiService:
    """Dependency Provider"""
    global _instance
    if _instance is None:
        _instance = GeminiService()
    return _instance

