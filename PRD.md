# Product Requirements Document (PRD)

## 1. Product Overview

The **Asit AWS Deployment Automation End-to-End** application is a production-grade, multi-modal AI assistant platform. This MVP is designed to showcase an automated deployment pipeline to AWS using GitHub Actions, while providing a functional web interface for users to interact with an AI model and upload files. The primary focus is establishing a scalable architecture, robust infrastructure, and seamless developer experience via Dockerized local development and automated CI/CD.

## 2. Target Audience

- **End-Users**: Users requiring an AI chatbot capable of conversing and assisting with various tasks.
- **Developers / DevOps Engineers**: Professionals interested in a reference architecture for deploying full-stack AI applications on AWS ECS (Fargate) with fully automated pipelines.

## 3. Goals & Non-Goals

### 3.1. Goals
- Provide a clean, modern Next.js frontend for AI interactions.
- Provide a fast, robust FastAPI backend for handling LLM and S3 storage integrations.
- Establish a one-line local development setup using Docker Compose.
- Establish a complete, automated deployment pipeline to AWS utilizing GitHub Actions.
- Ensure the architecture is easily extensible for future RAG (Retrieval-Augmented Generation) capabilities.

### 3.2. Non-Goals (For MVP Phase)
- Implement user authentication and authorization.
- Advanced document parsing and embedding vectorizations (RAG functionality is a future enhancement).
- Complex multi-agent workflows.
- Fully wired persistent MongoDB state (currently simulated via in-memory dictionary for immediate ease of deployment).

## 4. Key Features

1. **AI Chat Interface**: 
   - Interactive, real-time messaging with an OpenAI-powered assistant.
   - Context-aware conversations maintained per session ID.
2. **File Management**: 
   - Ability to upload files/documents, seamlessly interfacing with AWS S3 for cloud object storage.
3. **CI/CD Automation**:
   - Automated Docker image builds, testing, and deployment to AWS via a dedicated GitHub Actions `.github/workflows/deploy.yml` pipeline.
4. **Cloud-Native Architecture**:
   - Application designed for stateless horizontal scaling using containerized (Docker) components deployable to ECS/Fargate.

## 5. System Architecture

The following Mermaid diagram outlines the high-level architecture across the Frontend, Backend, External Services, and Cloud Infrastructure:

```mermaid
graph TD
    %% Define User and Interface
    User((User))
    
    %% Define System Boundary
    subgraph "Application Stack (AWS ECS / Local Docker)"
        Frontend["Next.js Frontend (React 19)"]
        Backend["FastAPI Backend (Python 3)"]
        
        %% Databases
        subgraph "Data & Cache Layer"
            MongoDB[("MongoDB (State/Metadata)")]
            Redis[("Redis (Caching)")]
        end
    end
    
    %% External Integrations
    subgraph "External & Cloud Services"
        OpenAI["OpenAI API (GPT-3.5/4)"]
        S3["AWS S3 (Document Storage)"]
    end
    
    %% CI/CD
    subgraph "CI/CD Pipeline"
        GitHub["GitHub Actions"]
    end
    
    %% Connections
    User -->|HTTP Requests| Frontend
    Frontend -->|REST API Calls| Backend
    Backend <-->|Fetch/Store Chat History| MongoDB
    Backend <-->|Session/Cache retrieval| Redis
    
    Backend -->|Generate Chat Completions| OpenAI
    Backend -->|Upload Documents| S3
    
    %% Deployment flow
    GitHub -.->|Builds & Deploys Docker Images| Frontend
    GitHub -.->|Builds & Deploys Docker Images| Backend

    %% Styling
    classDef primary fill:#2563eb,stroke:#1e40af,stroke-width:2px,color:#fff;
    classDef secondary fill:#059669,stroke:#047857,stroke-width:2px,color:#fff;
    classDef database fill:#d97706,stroke:#b45309,stroke-width:2px,color:#fff;
    classDef external fill:#7c3aed,stroke:#5b21b6,stroke-width:2px,color:#fff;
    classDef config fill:#4b5563,stroke:#374151,stroke-width:2px,color:#fff;
    
    class Frontend,Backend primary;
    class OpenAI,S3 external;
    class MongoDB,Redis database;
    class GitHub config;
```

## 6. Technical Stack

### 6.1. Frontend
- **Framework**: Next.js 16 (App Router)
- **Library**: React 19
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Markdown Processing**: React Markdown

### 6.2. Backend
- **Framework**: FastAPI (Python 3.10+)
- **Server**: Uvicorn
- **AI Integration**: OpenAI async client
- **AWS API**: Boto3 (for S3 interactions)
- **Data Validation**: Pydantic & Pydantic-Settings
- **DB Driver**: Motor (Async PyMongo)

### 6.3. Infrastructure & Deployment
- **Containerization**: Docker & Docker Compose
- **Databases**: MongoDB (State), Redis (Caching)
- **Cloud Provider**: AWS (ECS, S3)
- **CI/CD**: GitHub Actions

## 7. Deployment Strategy (AWS)

The platform focuses heavily on deployment automation.
- **Source of Truth**: `main` branch on GitHub.
- **Trigger**: Pushes to `main`.
- **Pipeline steps** (`.github/workflows/deploy.yml`):
    1. Checkout Code.
    2. Setup environment (Node, Python, Docker).
    3. Build Docker images for `frontend` and `backend`.
    4. Authenticate to AWS ECR.
    5. Push images to ECR.
    6. Trigger a deployment update on ECS Fargate utilizing the fresh containers.
- **Monitoring**: Logs are streamed to AWS CloudWatch with potential visualizations in Grafana.

## 8. Future Enhancements Roadmap

1. **RAG Integration**: Integrate a Vector Database (e.g., Pinecone or pgvector) and an embedding model to enable conversational querying of uploaded documents.
2. **Authentication**: Implement JWT or OAuth-based (Auth0 / AWS Cognito) user authentication.
3. **Database Integration**: Fully replace the MVP in-memory dictionary with persistent MongoDB collections across all environments.
4. **WebSocket Support**: Transition the Chat API from standard REST to WebSockets for low-latency streaming responses.
