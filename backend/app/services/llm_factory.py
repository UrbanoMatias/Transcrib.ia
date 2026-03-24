"""
LLM Factory Module for formatting raw transcriptions.
Supports dependency injection for multiple providers: Google Gemini, OpenAI, Claude.
"""

from google import genai
from google.genai import errors as genai_errors
from openai import OpenAI
import openai
from anthropic import Anthropic
import anthropic
import logging

logger = logging.getLogger(__name__)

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
    """Custom exception raised when an LLM provider encounters a formatting or authentication error."""
    pass


class LLMFormatter:
    """Base strategy interface for LLM transcription formatting."""
    def format_transcription(self, text: str) -> str:
        raise NotImplementedError


class GeminiFormatter(LLMFormatter):
    """Google Gemini strategy implementation via google-genai package."""
    def __init__(self, api_key: str):
        if not api_key:
            raise LLMFormatterError("Google Gemini API Key is missing. Please configure it in the header panel.")
        self.api_key = api_key

    def format_transcription(self, text: str) -> str:
        try:
            client = genai.Client(api_key=self.api_key)
            prompt = PROMPT_TEMPLATE.replace("{text}", text)
            
            response = client.models.generate_content(
                model="gemini-flash-latest", 
                contents=prompt
            )
            return response.text
            
        except genai_errors.APIError as e:
            err_str = str(e).lower()
            if "api_key_invalid" in err_str or "unauthorized" in err_str or "401" in err_str:
                raise LLMFormatterError("The Google Gemini API Key is invalid or has expired.")
            elif "quota" in err_str or "429" in err_str:
                raise LLMFormatterError("You have exhausted your usage limit (quota) for Google Gemini.")
            logger.error(f"[GeminiFormatter] APIError: {e}")
            raise LLMFormatterError("Unknown API Error connecting to Google Gemini.")
            
        except Exception as e:
            if "api key" in str(e).lower() or "credentials" in str(e).lower():
                raise LLMFormatterError("The provided Google Gemini API Key is incorrect.")
            logger.error(f"[GeminiFormatter] General Error: {e}")
            raise LLMFormatterError("Connection error with Google Gemini.")


class OpenAIFormatter(LLMFormatter):
    """OpenAI (ChatGPT) strategy implementation."""
    def __init__(self, api_key: str):
        if not api_key:
            raise LLMFormatterError("OpenAI API Key is missing. Please configure it in the header panel.")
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
            raise LLMFormatterError("The provided OpenAI API Key is invalid.")
        except openai.RateLimitError:
            raise LLMFormatterError("You have no balance or reached the rate limit on your OpenAI account.")
        except Exception as e:
            logger.error(f"[OpenAIFormatter] General Error: {e}")
            raise LLMFormatterError("Error processing with OpenAI.")


class AnthropicFormatter(LLMFormatter):
    """Anthropic (Claude) strategy implementation."""
    def __init__(self, api_key: str):
        if not api_key:
            raise LLMFormatterError("Anthropic (Claude) API Key is missing. Please configure it in the header panel.")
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
            
            return getattr(response.content[0], 'text', "Error extracting text.")
            
        except anthropic.AuthenticationError:
            raise LLMFormatterError("The Anthropic API Key is incorrect or was rejected.")
        except anthropic.RateLimitError:
            raise LLMFormatterError("You have no credits or exceeded your quota in Anthropic.")
        except Exception as e:
            logger.error(f"[AnthropicFormatter] General Error: {e}")
            raise LLMFormatterError("Error processing with Anthropic.")


class LLMFactory:
    """Factory to instantiate the correct strategy based on the requested provider."""
    
    @staticmethod
    def get_formatter(provider: str, api_key: str) -> LLMFormatter:
        """
        Returns an instance of an LLMFormatter implementation for the selected provider.
        
        Args:
            provider (str): The identifier ('openai', 'anthropic', 'gemini').
            api_key (str): The credential key to initialize the client.
        """
        provider_norm = provider.strip().lower()
        if provider_norm == "openai":
            return OpenAIFormatter(api_key)
        elif provider_norm == "anthropic":
            return AnthropicFormatter(api_key)
        elif provider_norm == "gemini":
            return GeminiFormatter(api_key)
        else:
            raise LLMFormatterError("Unrecognized AI provider. Choose Google, OpenAI, or Anthropic.")

