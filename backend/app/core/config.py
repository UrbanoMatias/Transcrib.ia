import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    """
    Centralized configurations loaded from environment variables and defaults.
    """
    GOOGLE_API_KEY: str = os.getenv("GOOGLE_API_KEY", "")
    ALLOWED_EXTENSIONS: set = {'.mp3', '.wav', '.ogg', '.m4a', '.aac', '.mp4', '.mov', '.avi', '.mkv'}
    MAX_FILE_SIZE: int = 25 * 1024 * 1024  # 25MB

settings = Settings()

