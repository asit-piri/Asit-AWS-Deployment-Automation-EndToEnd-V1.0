import uuid
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from models.schema import FileResponse
from services.storage import upload_file_to_s3

router = APIRouter()

@router.post("/upload", response_model=FileResponse)
async def upload_document(
    file: UploadFile = File(...),
    session_id: str = Form(...)
):
    try:
        url = upload_file_to_s3(file, session_id)
        
        # Here we would typically save file metadata to MongoDB (omitted for brevity)
        
        return FileResponse(
            id=str(uuid.uuid4()),
            filename=file.filename,
            content_type=file.content_type,
            url=url
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
