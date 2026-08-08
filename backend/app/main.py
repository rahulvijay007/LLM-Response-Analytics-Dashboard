from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import brands, metrics, responses
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(title="LLM Response Analytics Dashboard API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(brands.router)
app.include_router(metrics.router)
app.include_router(responses.router)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
