import uuid
from fastapi import APIRouter
from models.schema import MessageCreate, MessageResponse
from services.llm_service import generate_response

router = APIRouter()

# In a real app, this would be stored in MongoDB
# For this MVP without a fully configured mongo instance, we use an in-memory dict
mock_db_history = {}

@router.post("/", response_model=MessageResponse)
async def chat(message: MessageCreate):
    session_id = message.session_id
    
    if session_id not in mock_db_history:
        mock_db_history[session_id] = [
            {"role": "system", "content": "You are a helpful AI assistant."}
        ]
        
    # Add user message to history
    mock_db_history[session_id].append({"role": "user", "content": message.content})
    
    # Generate response
    assistant_content = await generate_response(mock_db_history[session_id])
    
    # Add assistant response to history
    mock_db_history[session_id].append({"role": "assistant", "content": assistant_content})
    
    # Store in MongoDB (simulated)
    
    return MessageResponse(
        id=str(uuid.uuid4()),
        role="assistant",
        content=assistant_content,
        sources=[]
    )
