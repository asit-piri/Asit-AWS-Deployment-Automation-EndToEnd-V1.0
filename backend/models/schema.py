from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class MessageCreate(BaseModel):
    content: str
    session_id: str

class MessageResponse(BaseModel):
    id: str
    role: str
    content: str
    sources: Optional[List[str]] = []

class FileResponse(BaseModel):
    id: str
    filename: str
    content_type: str
    url: str

class Conversation(BaseModel):
    session_id: str
    user_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class DBMessage(BaseModel):
    message_id: str
    session_id: str
    role: str
    content: str
    sources: Optional[List[str]] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
