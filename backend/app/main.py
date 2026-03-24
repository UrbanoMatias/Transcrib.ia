from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import transcription

def create_app() -> FastAPI:
    """
    Application factory pattern for FastAPI.
    Registers middleware, routers, and static endpoints.
    """
    app = FastAPI(
        title="Transcrib.ia API",
        version="1.0.0",
        contact={
            "name": "Matias Urbano",
            "email": "urbanomatias007@gmail.com",
        },
        license_info={
            "name": "MIT",
        },
    )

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
        """Health check endpoint for Docker/Kubernetes probes."""
        return {"status": "ok"}

    return app

app = create_app()

if __name__ == "__main__":
    import uvicorn
    # In local development, run app directly
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)

