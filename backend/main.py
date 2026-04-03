from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import chat, files
import os

app = FastAPI(title="AI Assistant API", version="1.0.0")

# Configure CORS
origins = [
    "http://localhost:3000",
    os.getenv("FRONTEND_URL", "http://localhost:3000")
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(files.router, prefix="/api/files", tags=["Files"])

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
