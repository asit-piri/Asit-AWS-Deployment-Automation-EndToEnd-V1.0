# High-Level Design (HLD) Document

## 1. Introduction
This High-Level Design (HLD) document details the architectural structure, component interactions, and data workflows of the **Asit AWS Deployment Automation End-to-End** system. The application serves as a comprehensive scaffolding for a production-grade, multi-modal AI assistant utilizing Next.js, FastAPI, MongoDB, Redis, and automated AWS ECS (Elastic Container Service) deployment via GitHub Actions.

---

## 2. System Architecture Outline

The system follows a classic decoupled client-server architecture, tailored for cloud-native deployment. 
- **Frontend Layer**: Next.js App Router providing a responsive User Interface.
- **Backend / API Layer**: FastAPI serving as the orchestration layer between the user, underlying AI LLM (OpenAI), and object storage (Amazon S3).
- **Data & Caching Layer**: MongoDB for persisted state (conversations, metadata) and Redis for fast in-memory caching and session tracking.

### 2.1 Infrastructure View
The components are containerized via Docker. In a production environment, AWS Fargate handles the compute for the containers without requiring EC2 management. GitHub Actions acts as the CI/CD broker, pushing artifacts to ECR and triggering ECS task updates.

---

## 3. Component Breakdown

### 3.1 Frontend Service (Next.js)
- **Role**: Presentation layer. Renders chat interfaces, Markdown rendering of AI responses, and file upload forms.
- **Technologies**: Next.js 16 (React 19), Tailwind CSS v4, Lucide React.
- **Networking**: Configured to point to the backend API via the `NEXT_PUBLIC_API_URL` environment variable.

### 3.2 Backend Service (FastAPI)
- **Role**: Core business logic and external service ingestion.
- **Framework**: FastAPI (Asynchronous API handling via Uvicorn).
- **Sub-Modules**:
  - `main.py`: Entry point, CORS configuration, Route inclusion.
  - `models/schema.py`: Pydantic data models for Type validation and OpenAPI swagger generation.
  - `routes/chat.py`: Handles contextual interactions mapping user `session_id` to conversational history.
  - `routes/files.py`: Exposes a unified upload interface yielding securely to S3.
  - `services/llm_service.py`: Wrapper for OpenAIApi integration.
  - `services/storage.py`: Wrapper around Boto3 for AWS S3 file persistence.

### 3.3 Persistence Layer
- **MongoDB**: Used conceptually (currently mock-simulated for MVP) to maintain unstructured conversational sessions (`Conversation`, `DBMessage`).
- **Redis**: Designed for session token caching, fast rate-limiting, and ephemeral state storage.
- **Amazon S3**: Deep storage for user-uploaded documents (e.g., PDF, CSV).

---

## 4. Data Workflows

### 4.1 Chat Completion WorkFlow
When a user sends a message, the system requires contextual retrieval and LLM processing.

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend as FastAPI Backend
    participant DB as MongoDB/In-Memory
    participant LLM as OpenAI GPT
    
    User->>Frontend: Types Message
    Frontend->>Backend: POST /api/chat {content, session_id}
    Backend->>DB: Fetch History for session_id
    DB-->>Backend: Returns List[Messages]
    Backend->>Backend: Append User Message to History
    Backend->>LLM: Request Completion (History)
    LLM-->>Backend: AI Generated Response
    Backend->>DB: Save Assistant Response to History
    Backend-->>Frontend: Return MessageResponse {id, role, content}
    Frontend->>User: Displays Response
```

### 4.2 File Upload Workflow
When a user uploads a document.

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend as FastAPI Backend
    participant S3 as Amazon S3
    
    User->>Frontend: Selects File & Uploads
    Frontend->>Backend: POST /api/files/upload (multipart/form-data)
    Backend->>Backend: Validate File and Session
    Backend->>S3: Upload Stream via Boto3
    S3-->>Backend: Return Public/Presigned URL
    Backend-->>Frontend: Return FileResponse {filename, url}
    Frontend->>User: Renders File Access/Attachment UI
```

---

## 5. Core API Specifications

The Backend implements OpenAPI (Swagger) specifications automatically available at `GET /docs`.

### 5.1 Chat Endpoint
- **URL**: `POST /api/chat/`
- **Request Body** (`MessageCreate`):
  ```json
  {
    "content": "What is the capital of France?",
    "session_id": "session-xyz-123"
  }
  ```
- **Response** (`MessageResponse`):
  ```json
  {
    "id": "uuid-1234-abcd",
    "role": "assistant",
    "content": "The capital of France is Paris.",
    "sources": []
  }
  ```

### 5.2 File Upload Endpoint
- **URL**: `POST /api/files/upload`
- **Content-Type**: `multipart/form-data`
- **Fields**:
  - `file`: The binary file buffer payload.
  - `session_id`: The string identifier matching the chat context.
- **Response** (`FileResponse`):
  ```json
  {
    "id": "uuid-9876",
    "filename": "report.pdf",
    "content_type": "application/pdf",
    "url": "https://ai-assistant-storage.s3.amazonaws.com/xyz/report.pdf"
  }
  ```

---

## 6. Deployment & Infrastructure Map

The infrastructure footprint leans on AWS for scalability.

1. **GitHub Actions (`.github/workflows/deploy.yml`)**: Continuous integration triggers on commits to the `main` branch. 
2. **AWS ECR (Elastic Container Registry)**: Action runners build and push Docker images for Frontend and Backend separately.
3. **AWS ECS on Fargate**: The target deployment environment. Fargate instances spin up task definitions pointing to the latest ECR tag.
4. **Environment Secrets**: `OPENAI_API_KEY`, `S3_BUCKET_NAME`, and Mongo URI strings should be securely piped via AWS Secrets Manager or GitHub Secrets during deployment execution.
5. **Observability**: Standard standard out (stdout) logs from the Docker containers map directly to AWS CloudWatch Log Groups.
