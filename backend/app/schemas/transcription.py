from pydantic import BaseModel

class TranscriptionResponse(BaseModel):
    """
    Standard JSON response schema for transcription requests.
    """
    filename: str
    text: str
    formatted_text: str

