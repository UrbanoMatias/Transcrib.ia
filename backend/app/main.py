from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import transcription

def create_app() -> FastAPI:
    app = FastAPI(title="TranscribirAI API", version="2.0.0")

    # Allow CORS for local development
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Include routers
    app.include_router(transcription.router, prefix="/api")

    @app.get("/health")
    async def health_check():
        return {"status": "ok"}

    return app

app = create_app()

if __name__ == "__main__":
    import uvicorn
    # En local corremos directamente app.main:app
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
