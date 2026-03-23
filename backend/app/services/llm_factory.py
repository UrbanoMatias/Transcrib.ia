from google import genai
from google.genai import errors as genai_errors
from openai import OpenAI
import openai
from anthropic import Anthropic
import anthropic

PROMPT_TEMPLATE = """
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

class LLMFormatterError(Exception):
    """Excepción personalizada para errores amigables de LLMs."""
    pass

class LLMFormatter:
    def format_transcription(self, text: str) -> str:
        raise NotImplementedError

class GeminiFormatter(LLMFormatter):
    def __init__(self, api_key: str):
        if not api_key:
            raise LLMFormatterError("Falta la API Key de Google Gemini. Por favor configúrala en el panel superior.")
        self.api_key = api_key

    def format_transcription(self, text: str) -> str:
        try:
            client = genai.Client(api_key=self.api_key)
            prompt = PROMPT_TEMPLATE.replace("{text}", text)
            response = client.models.generate_content(model="gemini-flash-latest", contents=prompt)
            return response.text
        except genai_errors.APIError as e:
            err_str = str(e).lower()
            if "api_key_invalid" in err_str or "unauthorized" in err_str or "401" in err_str:
                raise LLMFormatterError("La API Key de Google Gemini no es válida o ha caducado.")
            elif "quota" in err_str or "429" in err_str:
                raise LLMFormatterError("Has agotado tu límite de uso (cuota) en Google Gemini.")
            raise LLMFormatterError(f"Error desconocido en Google Gemini: {str(e)}")
        except Exception as e:
            if "api key" in str(e).lower() or "credentials" in str(e).lower():
                raise LLMFormatterError("La API Key de Google Gemini proporcionada es incorrecta.")
            raise LLMFormatterError(f"Error de conexión con Google Gemini: {str(e)}")

class OpenAIFormatter(LLMFormatter):
    def __init__(self, api_key: str):
        if not api_key:
            raise LLMFormatterError("Falta la API Key de OpenAI. Por favor configúrala en el panel superior.")
        self.api_key = api_key

    def format_transcription(self, text: str) -> str:
        try:
            client = OpenAI(api_key=self.api_key)
            prompt = PROMPT_TEMPLATE.replace("{text}", text)
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}]
            )
            return response.choices[0].message.content or ""
        except openai.AuthenticationError:
            raise LLMFormatterError("La API Key de OpenAI (ChatGPT) introducida no es válida.")
        except openai.RateLimitError:
            raise LLMFormatterError("No tienes saldo o alcanzaste el límite en tu cuenta de OpenAI (ChatGPT).")
        except Exception as e:
            raise LLMFormatterError(f"Error procesando con OpenAI: {str(e)}")

class AnthropicFormatter(LLMFormatter):
    def __init__(self, api_key: str):
        if not api_key:
            raise LLMFormatterError("Falta la API Key de Anthropic (Claude). Por favor configúrala en el panel.")
        self.api_key = api_key

    def format_transcription(self, text: str) -> str:
        try:
            client = Anthropic(api_key=self.api_key)
            prompt = PROMPT_TEMPLATE.replace("{text}", text)
            response = client.messages.create(
                model="claude-3-haiku-20240307",
                max_tokens=2048,
                messages=[{"role": "user", "content": prompt}]
            )
            return getattr(response.content[0], 'text', "Error extrayendo texto.")
        except anthropic.AuthenticationError:
            raise LLMFormatterError("La API Key de Anthropic no es correcta o fue rechazada.")
        except anthropic.RateLimitError:
            raise LLMFormatterError("No tienes créditos o excediste tu cuota en Anthropic.")
        except Exception as e:
            raise LLMFormatterError(f"Error procesando con Anthropic: {str(e)}")

class LLMFactory:
    @staticmethod
    def get_formatter(provider: str, api_key: str) -> LLMFormatter:
        # Resolvemos el proveedor de IA con patrón Strategy
        if provider == "openai":
            return OpenAIFormatter(api_key)
        elif provider == "anthropic":
            return AnthropicFormatter(api_key)
        elif provider == "gemini":
            return GeminiFormatter(api_key)
        else:
            raise LLMFormatterError("Proveedor de IA no reconocido. Elige Google, OpenAI o Anthropic.")
