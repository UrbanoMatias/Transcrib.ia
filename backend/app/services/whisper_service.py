import whisper
import os
from moviepy import VideoFileClip
import tempfile

class WhisperService:
    def __init__(self, model_name="turbo"): # Default set to 'turbo' for balanced speed/precision
        print(f"Loading Whisper model: {model_name}...")
        self.model = whisper.load_model(model_name)
        self.current_model = model_name
        print(f"Model {model_name} loaded successfully.")

    def transcribe(self, file_path: str, model_name: str = "turbo") -> str:
        # Reload model if it differs from the currently loaded one
        if model_name != self.current_model:
            print(f"Switching Whisper model to: {model_name}...")
            self.model = whisper.load_model(model_name)
            self.current_model = model_name
            
        # Supported video extensions for audio extraction
        video_extensions = ['.mp4', '.avi', '.mov', '.mkv']
        file_ext = os.path.splitext(file_path)[1].lower()
        
        target_audio_path = file_path
        temp_audio = None

        if file_ext in video_extensions:
            print(f"Extracting audio from video: {file_path}")
            temp_audio = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False)
            video = VideoFileClip(file_path)
            video.audio.write_audiofile(temp_audio.name, logger=None)
            target_audio_path = temp_audio.name
            video.close()

        print(f"Transcribing: {target_audio_path}")
        result = self.model.transcribe(target_audio_path)
        
        # Cleanup temporary audio file if it was created
        if temp_audio:
            os.unlink(temp_audio.name)

        return result["text"]

# Dependency injection helper
_instance = None

def get_whisper_service() -> WhisperService:
    global _instance
    if _instance is None:
        _instance = WhisperService()
    return _instance
