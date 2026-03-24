# Architecture & Data Flow

Transcrib.ia uses a clear decoupling of concerns between the **Frontend (View & State Management)**, the **FastAPI Middleware (Orchestrator)**, the **Local Model (Whisper)**, and the **External APIs (LLM Factory)**.

Below is a detailed sequence diagram showing the interactions across these layers when a user uploads a media file.

## Core Interaction Flow

```mermaid
sequenceDiagram
    autonumber
    participant U as User (Browser)
    participant F as React / Vite (Client)
    participant API as FastAPI (Backend)
    participant W as Whisper (Local GPU/CPU)
    participant LLM as LLMFactory (Gemini/ChatGPT/Claude)

    U->>F: Upload Audio/Video + Select Model
    F->>F: Pre-validate API Key (if required)
    F->>API: HTTP POST /transcribe (FormData: file + provider + key)
    
    API->>API: Validation (Extensions & File Size Check)
    API->>LLM: Pre-flight auth check (Instantiate Formatter)
    
    alt Pre-flight fails
        LLM-->>API: HTTPException 400 (Invalid Key)
        API-->>F: Error detail
        F-->>U: Alert "LLM API Key Missing/Invalid"
    else Auth Success
        API->>W: Extract Audio & Transcribe (tiny/base/turbo)
        Note over W: Local heavy-lifting.<br>Zero data leaves the machine.
        W-->>API: Returns raw unstructured text
        
        API->>LLM: Execute selected format_transcription(raw_text)
        Note over LLM: Strategy Pattern translates<br>it to the selected vendor API.
        LLM-->>API: Returns formatted Markdown
        
        API-->>F: JSON Response {text, formatted_text}
        
        F->>F: Sync to window.localStorage
        F-->>U: Renders formatted Dual-Pane Results
    end
```

## System Dependencies

- **Frontend Environment**: Node.js ecosystem (`npm`), React Hooks (`useTranscription`, `usePersistence`), SweetAlert2, framer-motion.
- **Backend Environment**: Python 3 Virtual Environment (`venv`), FastAPI, `python-multipart`, Pytest.
- **Audio Processing**: Required system installation of **FFmpeg**.
- **Local AI Processing**: OpenAI `whisper` python package (loads PyTorch underlying models).
- **External Dependencies**: Requires active API Keys from Google Studio, OpenAI, or Anthropic (Depending on the selected User Interface strategy).

