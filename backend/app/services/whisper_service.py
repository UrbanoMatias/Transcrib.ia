"""
Audio Transcription Service powered by OpenAI's Whisper.
Manages lazy-loading, caching, and running Whisper models.
"""

import whisper
import os
import logging
import tempfile
from moviepy import VideoFileClip

logger = logging.getLogger(__name__)


class WhisperService:
    """
    Singleton-like service to hold the active Whisper model in memory.
    It automatically unloads and loads different model sizes on demand to avoid RAM saturation.
    """
    def __init__(self, model_name="turbo"):
        # Default set to 'turbo' for a balanced speed/precision ratio
        logger.info(f"Loading Whisper model: {model_name}...")
        self.model = whisper.load_model(model_name)
        self.current_model = model_name
        logger.info(f"Whisper model '{model_name}' loaded successfully.")

    def transcribe(self, file_path: str, model_name: str = "turbo") -> str:
        """
        Transcribes an audio or video file.
        Automatically extracts audio tracks from video formats to optimize processing.
        
        Args:
            file_path (str): The absolute path to the media file.
            model_name (str): The Whisper model architecture requested ('base', 'small', 'turbo').
        """
        # Hot-swap model if the requested one differs from the currently cached one
        if model_name != self.current_model:
            logger.info(f"Switching Whisper model to: {model_name}...")
            self.model = whisper.load_model(model_name)
            self.current_model = model_name
            
        # Supported video extensions for audio extraction
        video_extensions = ['.mp4', '.avi', '.mov', '.mkv']
        file_ext = os.path.splitext(file_path)[1].lower()
        
        target_audio_path = file_path
        temp_audio = None

        if file_ext in video_extensions:
            logger.info(f"Extracting audio track from video file: {file_path}")
            temp_audio = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False)
            video = VideoFileClip(file_path)
            
            # Suppress moviepy logging noise
            video.audio.write_audiofile(temp_audio.name, logger=None)
            target_audio_path = temp_audio.name
            video.close()

        logger.info(f"Starting Whisper inference on: {target_audio_path}")
        result = self.model.transcribe(target_audio_path)
        
        # Cleanup injected temporary audio file if one was created
        if temp_audio and os.path.exists(temp_audio.name):
            os.unlink(temp_audio.name)

        return result["text"]


# Dependency injection helper
_instance = None

def get_whisper_service() -> WhisperService:
    """Dependency injection provider for FastAPI routing."""
    global _instance
    if _instance is None:
        _instance = WhisperService()
    return _instance

