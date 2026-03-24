import pytest
from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app
from app.services.whisper_service import get_whisper_service

client = TestClient(app)

# --- Mocks to prevent hitting GPU or real APIs during tests ---
class MockWhisperService:
    def transcribe(self, file_path: str, model_name: str = "turbo") -> str:
        return "Transcripción de prueba generada por el Mock."

class MockFormatter:
    def format_transcription(self, text: str) -> str:
        return "### Análisis Simulado\n\n- Tarea 1\n- Tarea 2"

# Mock the FastAPI dependency for Whisper
app.dependency_overrides[get_whisper_service] = lambda: MockWhisperService()

# --- Suite de Pruebas ---

def test_health_check():
    """Prueba que el servidor FastAPI esté respondiendo correctamente."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_transcribe_invalid_extension():
    """Prueba que la API rechace archivos con formatos no soportados por seguridad."""
    files = {'file': ('documento.pdf', b'fake pdf content', 'application/pdf')}
    response = client.post("/api/transcribe", files=files)
    
    assert response.status_code == 400
    assert "Format '.pdf' not supported" in response.json()["detail"]

@patch("app.api.routes.transcription.LLMFactory.get_formatter", return_value=MockFormatter())
def test_transcribe_success_mocked(mock_get_formatter):
    """Prueba un flujo completo exitoso usando Mocks inyectados (Sin consumo real de IA)."""
    # Simulamos enviar un MP3 válido
    files = {'file': ('audio_prueba.mp3', b'fake audio data headers', 'audio/mpeg')}
    response = client.post("/api/transcribe", files=files)
    
    # Validamos que devuelva HTTP 200 OK
    assert response.status_code == 200
    
    data = response.json()
    # Verificamos la estructura de respuesta (TranscriptionResponse)
    assert data["filename"] == "audio_prueba.mp3"
    assert "Transcripción de prueba" in data["text"]
    assert "Análisis Simulado" in data["formatted_text"]

