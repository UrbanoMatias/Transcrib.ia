from google import genai
from app.core.config import settings

class GeminiService:
    def __init__(self):
        api_key = settings.GOOGLE_API_KEY
        if api_key:
            print("Configuring Google GenAI Client...")
            self.client = genai.Client(api_key=api_key)
            print("Gemini Client configured successfully.")
        else:
            print("WARNING: GOOGLE_API_KEY not found in .env")
            self.client = None

    def format_transcription(self, text: str) -> str:
        if not self.client:
            return "Error: No se encontró la API Key de Google en el archivo .env."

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
            print("Sending text to Gemini (via google-genai)...")
            response = self.client.models.generate_content(
                model="gemini-flash-latest", contents=prompt
            )
            print("Gemini response received successfully.")
            return response.text
        except Exception as e:
            print(f"ERROR in GeminiService: {str(e)}")
            return f"Error processing with Gemini: {str(e)}"

# Dependency injection helper
_instance = None

def get_gemini_service() -> GeminiService:
    global _instance
    if _instance is None:
        _instance = GeminiService()
    return _instance
