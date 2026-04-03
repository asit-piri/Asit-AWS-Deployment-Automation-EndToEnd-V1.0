# Low-Level Design (LLD) Document

## 1. Introduction
This Low-Level Design (LLD) document drills into the specific modules, functions, classes, and detailed configurations of the **Asit AWS Deployment Automation End-to-End** application. It serves as a technical handbook for developers to understand the internal mechanizations of the Frontend components, Backend services, Data schemas, and exact Infrastructure routing rules.

---

## 2. Frontend Component Design (Next.js Application)

Located in `frontend/src/`, this layer uses React 19 Server Components and Client Components to build an interactive AI chat interface.

### 2.1. `app/page.tsx`
- **Type**: Server Component (Layout).
- **Responsibility**: Provides the main application container mapped to the root URL `/`. Applies global Tailwind utility classes for layout sizing and background rendering (`bg-gray-950`).
- **Dependencies**: Imports and mounts the `<ChatWindow />` component.

### 2.2. `components/ChatWindow.tsx`
- **Type**: Client Component (`"use client"`).
- **Responsibility**: Manages the local state of the conversation (array of messages), user input box, and auto-scrolling behavior. Connects to `NEXT_PUBLIC_API_URL/api/chat`.
- **State Management**:
  - `messages`: List of `{ role, content, id }` objects.
  - `isLoading`: Boolean to toggle UI loading states during API fetches.
- **Sub-components Rendered**: `<FileUploader />` (conditionally or alongside text input).

### 2.3. `components/FileUploader.tsx`
- **Type**: Client Component.
- **Responsibility**: Renders a file dialogue or drag-and-drop zone. Connects to `NEXT_PUBLIC_API_URL/api/files/upload`.
- **Logic**: Handles HTTP `multipart/form-data` payload construction and displays upload progress or error states.

---

## 3. Backend Controller Design (FastAPI)

Located in `backend/routes/`, handling the direct HTTP surface area.

### 3.1. Chat Route (`routes/chat.py`)
- **Controller**: `@router.post("/", response_model=MessageResponse)`
- **Function definition**: `async def chat(message: MessageCreate):`
- **Low-Level Logic**:
  1. Checks for the `session_id` within the mock-DB (simulating a Mongo connection).
  2. If new session, injects a system prompt (`{"role": "system", "content": "You are a helpful AI assistant."}`).
  3. Appends user `content` to the session array.
  4. Yields to `llm_service.generate_response`.
  5. Appends the AI response back to the session array and returns a `MessageResponse` payload containing a UUID.

### 3.2. Files Route (`routes/files.py`)
- **Controller**: `@router.post("/upload", response_model=FileResponse)`
- **Function definition**: `async def upload_document(file: UploadFile = File(...), session_id: str = Form(...)):`
- **Low-Level Logic**:
  1. Captures binary stream via FastAPI's `UploadFile` type.
  2. Parses extension and pushes to `services.storage.upload_file_to_s3`.
  3. Traps exceptions, returning an HTTP 500 error if the S3 upload sequence fails.

---

## 4. Backend Service / Core Logic Design

Located in `backend/services/`.

### 4.1. LLM Service (`services/llm_service.py`)
- **Initialization**: Asynchronously creates an `AsyncOpenAI` client using `OPENAI_API_KEY` scoped from `.env` or system variables.
- **Function `generate_response(messages: List[Dict[str, str]]) -> str`**:
  - **Try Block**: Invokes `client.chat.completions.create`. Hardcoded to target model `gpt-3.5-turbo` (configurable to `gpt-4`). Fixed temperature of `0.7` and `max_tokens=500` for conversational fluency vs. cost control.
  - **Except Block**: Catches all network/API errors, returning a static graceful fallback message.

### 4.2. Storage Service (`services/storage.py`)
- **Initialization**: Connects a `boto3.client('s3')` enforcing the generic `AWS_REGION` and `S3_BUCKET_NAME`.
- **Function `upload_file_to_s3(file: UploadFile, session_id: str) -> str`**:
  - Automatically isolates the file extension from the raw filename.
  - Generates a collision-free S3 Object Key via UUID: `"{session_id}/{uuid.uuid4()}.{ext}"`.
  - Simulates the upload (`upload_fileobj`) yielding a directly accessible URL for the Frontend to map into the chat window.

---

## 5. Schema & Data Models

Located in `backend/models/schema.py`. Powered by `pydantic`.

### 5.1. API DTOs (Data Transfer Objects)
- **`MessageCreate`**: `content` (str), `session_id` (str).
- **`MessageResponse`**: `id` (str), `role` (str), `content` (str), `sources` (Optional[List[str]]).
- **`FileResponse`**: `id` (str), `filename` (str), `content_type` (str), `url` (str).

### 5.2. Database Domain Models
- **`Conversation`**: Maintains high-level metadata (e.g., `session_id`, `created_at`, `updated_at`).
- **`DBMessage`**: Deep representation of a single node in a conversation tree (`message_id`, `session_id`, `role`, `content`, `created_at`).

---

## 6. Detailed AWS Infrastructure Logic

### 6.1. Deployment Secrets Injection
AWS Secrets Manager securely provides strings to the ECS Fargate Execution role. The task definition explicitly injects the `openai_api_key` Secret ARN directly into the Backend container environment variables as `OPENAI_API_KEY` ensuring it never lives in plaintext.

### 6.2. Application Load Balancer Routing
To host both frontend and backend on the same domain without CORS nightmares, an explicitly defined ALB ruleset is utilized:
- **Rule 1 (Priority)**: IF request path matches `/api/*` THEN forward to Target Group `TG-Backend` (port 8000).
- **Rule 2 (Default)**: ALL other requests (`/*`) forward to Target Group `TG-Frontend` (port 3000).

### 6.3 Docker Composition
Local environment bridges these networks. `docker-compose.yml` ensures:
- Node container serves `localhost:3000`.
- Python container serves `localhost:8000`.
- Environment linking explicitly tells Next.js (`NEXT_PUBLIC_API_URL=http://localhost:8000`) how to target the API on loopback networking.
