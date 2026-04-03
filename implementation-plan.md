# Full-Stack AI Assistant Application & Cloud Deployment Plan

This document outlines the architecture, setup, and implementation path to build a production-grade AI assistant with ChatGPT-like capabilities, complete with AWS deployment automation.

## User Review Required

> [!IMPORTANT]  
> Please review the proposed architecture, components, and the step-by-step implementation plan. Before we execute any code generation or setup, I need your confirmation that this aligns perfectly with your vision. 

## 1. System Architecture

Below is the proposed high-level architecture diagram.

```mermaid
graph TD
    User([User]) -->|HTTPS| Route53[Amazon Route 53]
    Route53 --> ALB[Application Load Balancer]
    ALB -->|/api/*| Backend[FastAPI on ECS Fargate]
    ALB -->|/*| Frontend[Next.js on ECS Fargate]

    Backend -->|Document Storage| S3[Amazon S3]
    Backend -->|Chat History & Metadata| DB[(MongoDB Atlas)]
    Backend -->|Cache & Sessions| Redis[(Amazon ElastiCache)]
    Backend -->|Secrets & Keys| SM[AWS Secrets Manager]
    Backend -->|Prompts & Inference| LLM[LLM API e.g. OpenAI]
    
    Backend -->|Application Logs| CW[AWS CloudWatch]
    Frontend -->|Application Logs| CW
    
    CW --> Grafana[Amazon Managed Grafana]

    GitHub[GitHub Actions CI/CD] -->|Build & Push| ECR[Amazon ECR]
    GitHub -->|Deploy Target| ECS[Amazon ECS]
```

## 2. Proposed Changes & File Structure

Here is how we will structure the workspace and the files we will create.

### Project Structure
We will adopt a monorepo approach with separate directories for `frontend`, `backend`, and `infrastructure` (for scripts and GitHub actions context).

### Frontend (Next.js)

The frontend will provide a sleek, modern chat interface tailored for an AI assistant.
* Next.js, Tailwind CSS, TypeScript
* Markdown parser for rich text formatting and code block highlighting.
* File upload support and an in-chat PDF/document viewer.

#### [NEW] `frontend/Dockerfile`
#### [NEW] `frontend/package.json`
#### [NEW] `frontend/tailwind.config.ts`
#### [NEW] `frontend/src/app/page.tsx` (Main Chat Layout)
#### [NEW] `frontend/src/components/ChatWindow.tsx`
#### [NEW] `frontend/src/components/FileUploader.tsx`
#### [NEW] `frontend/src/lib/api.ts`

---

### Backend (FastAPI / Python)

The backend handles AI processing, vector embeddings (if required for RAG), file parsing, and orchestrating interactions with MongoDB and AWS services.

#### [NEW] `backend/Dockerfile`
#### [NEW] `backend/requirements.txt`
#### [NEW] `backend/main.py`
#### [NEW] `backend/routes/chat.py`
#### [NEW] `backend/routes/files.py`
#### [NEW] `backend/services/llm_service.py`
#### [NEW] `backend/services/storage.py` (AWS S3 Integration)
#### [NEW] `backend/models/schema.py` (MongoDB/Pydantic schemas)

---

### Infrastructure & Operations

Automated deployment configuration, CI/CD pipelines, and AWS setup documentation.

#### [NEW] `.github/workflows/deploy.yml` (CI/CD Pipeline)
#### [NEW] `infrastructure/aws-setup-guide.md` (Step-by-step CLI commands for AWS services)
#### [NEW] `infrastructure/monitoring-setup.md` (CloudWatch + Grafana commands)
#### [NEW] `docker-compose.yml` (For local development ease)

## 3. MongoDB Schema Design Overview

We will design two primary collections:
1. **Conversations:** `session_id`, `user_id`, `title`, `created_at`, `updated_at`
2. **Messages:** `message_id`, `session_id`, `role` (user/assistant), `content`, `sources` (list of referenced file metadata).
3. **Files:** `file_id`, `session_id`, `s3_key`, `filename`, `content_type`, `uploaded_at`

## 4. Open Questions

> [!WARNING]  
> 1. **LLM Provider:** Should we assume OpenAI (ChatGPT API) for the integration initially, or do you have another provider in mind?
> 2. **File Storage:** I have included **Amazon S3** in the diagram to robustly handle the uploaded files so that the backend is completely stateless and container-friendly. Are you okay with adding S3 to the AWS stack requirement?
> 3. **Infrastructure as Code (IaC):** You mentioned "Use AWS CLI (or Terraform if needed)". For clarity and ease of execution in an initial setup, CLI commands are great. However, would you prefer I write a full set of Terraform files (`.tf`) for a more "production-grade" and reproducible deployment? 

## 5. Verification Plan

### Automated Tests
- Once files are generated, we will run local Docker builds (`docker build`) to ensure the `frontend` and `backend` images correctly compile.
- We will spin up `docker-compose up` locally to test the end-to-end connection between Next.js, FastAPI, and your chosen LLM.

### Manual Verification
- You will need to take the generated `infrastructure/aws-setup-guide.md` (or Terraform) to deploy resources in your AWS account.
- Add GitHub Secrets as instructed in the workflow file, trigger a push, and monitor the automated push to ECR and rollout in ECS Fargate.
- Visit the ALB endpoint to manually verify the application in the cloud.
