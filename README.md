# AI Assistant & AWS Deployment Automation

This repository contains a full-stack AI Assistant application built with Next.js, FastAPI, MongoDB, and Redis, designed for automated end-to-end deployment on AWS using GitHub Actions.

## Overview

The system features a multi-modal AI assistant capable of processing chats and files, deployed using a robust infrastructure.

### Tech Stack

*   **Frontend**: Next.js 16, React 19, Tailwind CSS v4, Lucide React
*   **Backend**: FastAPI, Python 3, Pydantic, Motor (Async MongoDB), OpenAI API, Boto3 (AWS)
*   **Database & Cache**: MongoDB, Redis
*   **Infrastructure**: Docker, Docker Compose, AWS (ECS/Fargate), GitHub Actions (CI/CD)

## Project Structure

```
.
├── backend/                # FastAPI backend application
│   ├── main.py             # Entry point for backend API
│   ├── models/             # Pydantic & database models
│   ├── routes/             # API endpoints (chat, files)
│   ├── services/           # Core logic and service integrations
│   ├── requirements.txt    # Python dependencies
│   └── Dockerfile          # Backend Dockerfile
├── frontend/               # Next.js frontend application
│   ├── src/                # Source code
│   ├── public/             # Static assets
│   ├── package.json        # Node.js dependencies
│   └── Dockerfile          # Frontend Dockerfile
├── infrastructure/         # AWS and Monitoring setup guides
│   ├── aws-setup-guide.md  # Guide for setting up AWS infrastructure
│   └── monitoring-setup.md # Guide for CloudWatch & Grafana monitoring
├── .github/                # GitHub Actions workflows
│   └── workflows/
│       └── deploy.yml      # CI/CD pipeline configuration
└── docker-compose.yml      # Local development setup
```

## Getting Started (Local Development)

### Prerequisites

*   [Docker](https://docs.docker.com/get-docker/) & Docker Compose
*   [Node.js](https://nodejs.org/) (for local frontend development)
*   [Python 3.10+](https://www.python.org/) (for local backend development)
*   An OpenAI API Key

### Environment Variables

Before starting, ensure you have the necessary environment variables set up. 

In the `backend` directory, create a `.env` file or export the following variable:
```bash
OPENAI_API_KEY=your_openai_api_key_here
```

### Running with Docker Compose (Recommended)

You can spin up the entire application stack (Frontend, Backend, MongoDB, Redis) locally using Docker Compose:

```bash
# Start all services in detached mode
docker-compose up -d --build
```

The services will be available at:
*   **Frontend**: http://localhost:3000
*   **Backend API**: http://localhost:8000
*   **Backend API Documentation (Swagger)**: http://localhost:8000/docs

## Deployment

This repository includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) for deploying the application to AWS ECS (Fargate). 

For detailed instructions on provisioning the required AWS infrastructure and configuring observability, refer to the guides in the `infrastructure/` directory:
1.  [AWS Setup Guide](infrastructure/aws-setup-guide.md)
2.  [Monitoring Setup](infrastructure/monitoring-setup.md)
