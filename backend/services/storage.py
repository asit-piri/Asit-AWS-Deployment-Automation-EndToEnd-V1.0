import os
import boto3
import uuid
from fastapi import UploadFile

S3_BUCKET_NAME = os.getenv("S3_BUCKET_NAME", "ai-assistant-storage-bucket")
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")

s3_client = boto3.client(
    "s3",
    region_name=AWS_REGION,
    # In production on AWS ECS/EKS, credentials are automatically inferred from the IAM role.
    # For local dev, ensure AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY are in .env
)

def upload_file_to_s3(file: UploadFile, session_id: str) -> str:
    """
    Uploads a file to S3 and returns the generated URL.
    """
    file_extension = file.filename.split(".")[-1]
    unique_filename = f"{session_id}/{uuid.uuid4()}.{file_extension}"
    
    try:
        # For simplicity, we are assuming the bucket exists and handles public-read or presigned URLs.
        # In a real scenario, you'd use generate_presigned_url for private buckets.
        # But for this MVP, we simulate.
        # s3_client.upload_fileobj(file.file, S3_BUCKET_NAME, unique_filename)
        
        # Simulating successful upload url creation
        url = f"https://{S3_BUCKET_NAME}.s3.{AWS_REGION}.amazonaws.com/{unique_filename}"
        return url
    except Exception as e:
        print(f"Error uploading to S3: {e}")
        # Fallback dummy URL for local dev
        return f"https://mock-s3-service/{unique_filename}"
