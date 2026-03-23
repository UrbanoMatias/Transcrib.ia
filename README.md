# Transcribir.ia - Local Media Transcriber

Personal application to transcribe audio (WhatsApp, MP3, etc.) or video (MP4) files to text 100% locally, privately, and for free.

## Prerequisites

1. **Python 3.10+**
2. **Node.js 18+**
3. **FFmpeg**: Essential for processing multimedia files.
   - If not installed, download from [ffmpeg.org](https://ffmpeg.org/download.html).
4. **Google Gemini API Key**: Required for intelligent formatting.
   - Obtain a free key at [Google AI Studio](https://aistudio.google.com/app/apikey).
   - Once obtained, paste it into the `backend/.env` file.

## How to Run the Application

For your convenience, an automatic startup script for Windows is included. Just follow these steps:

1. Double-click `iniciar_app.bat`.

Alternatively, run manually:

### Backend

1. `cd backend`
2. `venv\Scripts\activate`
3. `python main.py` (Starts the server at http://localhost:8000)

### Frontend

1. `cd frontend`
2. `npm run dev` (Starts the UI at http://localhost:5173)

---

## Features

- **Total Privacy**: No data is uploaded to the cloud. All processing occurs on your PC.
- **Whisper AI**: Uses OpenAI's most advanced local model for free.
- **Video Support**: Automatically extracts audio from video files for transcription.
- **Premium Design**: Modern interface with dark mode and smooth animations.
- **Persistence**: Results survive page refreshes via LocalStorage.
