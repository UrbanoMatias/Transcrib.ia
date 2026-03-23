from pydantic import BaseModel

class TranscriptionResponse(BaseModel):
    filename: str
    text: str
    formatted_text: str
