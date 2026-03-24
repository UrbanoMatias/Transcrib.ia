# Backend Architecture - Transcrib.ia

The `Transcrib.ia` Backend is a robust Python server powered by **FastAPI**. It handles audio and video file upload constraints, heavy local machine-learning processing using `Whisper`, and intelligent structural formatting through external LLM APIs (e.g., Google Gemini, Anthropic, OpenAI).

## 🗂️ Project Structure

Clean architecture is used for routing, logic abstraction, and configurations:

```text
backend/
├── app/
│   ├── api/routes/          # FastAPI Route handlers (e.g., /transcribe)
│   ├── core/                # Core configurations, Settings & .env loading
│   ├── schemas/             # Pydantic data validation schemas for in/out payloads
│   └── services/            # Domain Business Logic
│       ├── whisper_service.py # Local Transcription AI Handling
│       ├── gemini_service.py  # Specific LLM implementation
│       ├── llm_factory.py     # Strategy Pattern for vendor-agnostic formatting
│   └── main.py              # Server Entry point
├── tests/                   # Automated E2E & Unit Pytests 
├── .env.example             # Git-safe template for required keys
└── requirements.txt         # Package dependencies
```

## 🛠️ Required Setup

You need to create an isolated Python virtual environment before starting. 
Open your terminal inside the `backend/` directory:

1. **Create the environment:**
   ```bash
   python -m venv venv
   ```
2. **Activate the environment:**
   - Windows: `venv\Scripts\activate`
   - Linux/Mac: `source venv/bin/activate`
3. **Install exactly what is required:**
   ```bash
   pip install -r requirements.txt
   ```
4. **Environment Variables:**
   Copy the `.env.example` file to create your own `.env` inside the `backend` folder.
   *Note: Only the `GOOGLE_API_KEY` can be optionally loaded here as a server fallback, but the application is built to dynamically receive keys from the Frontend Settings.*

## 🚀 Running the Server

If you are developing or simply starting the server manually:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
Once it's running, you will have comprehensive **OpenAPI (Swagger)** documentation automatically generated at `http://localhost:8000/docs`.

## 🧪 Testing and CI

The backend validates inputs, protects against Memory Overflows (handling file sizes asynchronously without loading to RAM completely), and isolates LLM calls using Dependency Injection and mocks.

To run the automated tests locally:
```bash
pytest -v
```
All PRs are expected to pass the `tests/test_transcription_api.py` without actual AI calls by utilizing the `unittest.mock.patch` architecture programmed for `LLMFactory`.

