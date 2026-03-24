import os
import shutil
import tempfile
import logging
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from app.core.config import settings
from app.services.whisper_service import WhisperService, get_whisper_service
from app.services.llm_factory import LLMFactory, LLMFormatterError
from app.schemas.transcription import TranscriptionResponse

logger = logging.getLogger(__name__)
# Set basic config for logging if it hasn't been configured globally
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

router = APIRouter()


@router.post("/transcribe", response_model=TranscriptionResponse)
async def transcribe_file(
    file: UploadFile = File(...),
    model: str = Form("turbo"),
    provider: str = Form("gemini"),
    api_key: str = Form(""),
    whisper_service: WhisperService = Depends(get_whisper_service)
):
    """
    Handles the file upload, transcribes the audio using a specified Whisper model, 
    and formats the transcription using an external LLM provider.
    """
    logger.info(f"New transcription request: {file.filename} (Whisper: {model}, Provider: {provider})")
    
    # 1. Validate Extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400, 
            detail=f"Format '{file_ext}' not supported. Please upload an audio or video file (MP3, WAV, MP4, etc.)."
        )

    # 2. Validate Size (via seeking within the file stream)
    file_size = 0
    try:
        file.file.seek(0, os.SEEK_END)
        file_size = file.file.tell()
        file.file.seek(0)
    except Exception as e:
        logger.warning(f"Could not determine file size via seek: {e}")

    if file_size > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400, 
            detail=f"The file is too large ({file_size // (1024*1024)}MB). Maximum allowed is {settings.MAX_FILE_SIZE // (1024*1024)}MB."
        )

    # 3. Pre-validate LLM Provider & Credentials before running expensive Whisper inferences
    logger.info(f"Pre-validating credentials for provider: {provider}...")
    resolved_api_key = api_key
    if provider == "gemini" and not api_key:
        resolved_api_key = settings.GOOGLE_API_KEY
        
    try:
        # Instantiate formatter just to validate credentials exist and are correctly shaped
        _ = LLMFactory.get_formatter(provider, resolved_api_key)
    except LLMFormatterError as e:
        logger.warning(f"Pre-validation failed: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

    # 4. Process File
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name
        
        logger.info(f"File temporarily saved at: {tmp_path}")

        # 4. Transcription Phase (Whisper)
        logger.info(f"Starting transcription with Whisper ({model})...")
        original_text = whisper_service.transcribe(tmp_path, model_name=model)
        
        if not original_text or not str(original_text).strip():
            raise ValueError("Could not extract text from audio. Does the file contain speech?")

        # 6. Intelligent Formatting Phase (LLM)
        logger.info(f"Starting intelligent formatting with {provider.capitalize()}...")
        formatter = LLMFactory.get_formatter(provider, resolved_api_key)
        formatted_text = formatter.format_transcription(original_text)
        
        # Cleanup temp file
        os.unlink(tmp_path)

        return TranscriptionResponse(
            filename=file.filename,
            text=original_text,
            formatted_text=formatted_text
        )

    except LLMFormatterError as e:
        # Expected errors returned by the LLM providers gracefully
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)
        logger.warning(f"LLM formatting error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
        
    except ValueError as e:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)
        logger.warning(f"Validation error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
        
    except HTTPException:
        # Re-raise FastAPIs internal exceptions explicitly
        raise
        
    except Exception as e:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)
        
        logger.error(f"INTERNAL ERROR processing {file.filename}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error while processing audio. Check logs.")

