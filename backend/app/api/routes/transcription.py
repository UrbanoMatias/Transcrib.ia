from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
import os
import shutil
import tempfile
from app.core.config import settings
from app.services.whisper_service import WhisperService, get_whisper_service
from app.services.llm_factory import LLMFactory, LLMFormatterError
from app.schemas.transcription import TranscriptionResponse

router = APIRouter()

@router.post("/transcribe", response_model=TranscriptionResponse)
async def transcribe_file(
    file: UploadFile = File(...), 
    model: str = Form("turbo"),
    provider: str = Form("gemini"),
    api_key: str = Form(""),
    whisper_service: WhisperService = Depends(get_whisper_service)
):
    print(f"--- New transcription request: {file.filename} (Whisper: {model}, Provider: {provider}) ---")
    
    # 1. Validate Extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400, 
            detail=f"Format '{file_ext}' not supported. Please upload an audio or video file (MP3, WAV, MP4, etc.)."
        )

    # 2. Validate Size (via headers or reading)
    file_size = 0
    try:
        file.file.seek(0, os.SEEK_END)
        file_size = file.file.tell()
        file.file.seek(0)
    except Exception:
        pass

    if file_size > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400, 
            detail=f"The file is too large ({file_size // (1024*1024)}MB). Maximum allowed is 25MB."
        )

    # 3. Process File
    tmp_path = None
    try:
        suffix = file_ext
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name
        print(f"File temporarily saved at: {tmp_path}")

        # Process with Services
        print("Starting transcription with Whisper...")
        original_text = whisper_service.transcribe(tmp_path, model_name=model)
        
        if not original_text or original_text.strip() == "":
            raise ValueError("Could not extract text from audio. Does the file contain speech?")

        print(f"Starting intelligent formatting with {provider.capitalize()}...")
        formatter = LLMFactory.get_formatter(provider, api_key)
        formatted_text = formatter.format_transcription(original_text)
        
        # Cleanup
        os.unlink(tmp_path)

        return TranscriptionResponse(
            filename=file.filename,
            text=original_text,
            formatted_text=formatted_text
        )
    except LLMFormatterError as e:
        # Errores limpios y traducidos desde el LLM Factory
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)
        raise HTTPException(status_code=400, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)
        
        if isinstance(e, ValueError):
            raise HTTPException(status_code=400, detail=str(e))
            
        print(f"INTERNAL ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error while processing audio. Check logs.")
