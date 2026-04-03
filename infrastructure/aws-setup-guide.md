# AWS Setup Guide (Step-by-Step)

This guide walks you through setting up the necessary AWS infrastructure to host the AI assistant application.

## Prerequisites
- **AWS CLI** installed and configured (`aws configure`) with an Administrator-level IAM user.
- **Docker** installed and running on your local machine.

---

## 1. ECR (Elastic Container Registry)

Create repositories to hold the Docker images.

```bash
# Frontend Repo
aws ecr create-repository --repository-name ai-assistant-frontend --region us-east-1

# Backend Repo
aws ecr create-repository --repository-name ai-assistant-backend --region us-east-1
```

## 2. AWS Secrets Manager

Secure your API keys (like OpenAI) using Secrets Manager so Fargate can fetch them securely at runtime.

```bash
aws secretsmanager create-secret \
    --name openai_api_key \
    --secret-string "YOUR_ACTUAL_OPENAI_API_KEY" \
    --region us-east-1
```
*Note the ARN returned, you will need it for the ECS Task Execution Role.*

## 3. AWS S3 Storage

Create a storage bucket for document uploads.

```bash
aws s3api create-bucket --bucket ai-assistant-documents-bucket --region us-east-1
```

## 4. ECS Cluster

Create the Fargate cluster.

```bash
aws ecs create-cluster --cluster-name ai-assistant-cluster --region us-east-1
```

## 5. Application Load Balancer (ALB) Prep

Because ALB and networking is more complex to do purely via CLI without prior knowledge of your VPC's Subnet IDs and Security Group IDs, follow these steps in the **AWS Console**:

1. **VPC:** Ensure you use the default VPC or create a new one with at least 2 public subnets.
2. **Security Groups:** 
   - **ALB-SG**: Allow Inbound HTTP (80) and HTTPS (443) from `0.0.0.0/0`.
   - **ECS-Frontend-SG**: Allow Inbound `3000` from `ALB-SG`.
   - **ECS-Backend-SG**: Allow Inbound `8000` from `ALB-SG` or `ECS-Frontend-SG`.
3. **Load Balancer:** Go to EC2 -> Load Balancers -> Create Application Load Balancer.
   - Name: `ai-assistant-alb`
   - Scheme: Internet-facing
   - Subnets: Select 2 public subnets.
   - Security Groups: Assign `ALB-SG`.
   - **Listeners:** Create one on Port 80 routing to a new Target Group.
4. **Target Groups:**
   - **TG-Frontend**: Port `3000`, Target Type `IP`.
   - **TG-Backend**: Port `8000`, Target Type `IP`.
   - Update your ALB to use path-based routing (e.g. `/api/*` goes to `TG-Backend`, default `/*` goes to `TG-Frontend`).

## 6. ECS Task Definitions & Services

In the AWS ECS Console, create two Task Definitions (Fargate, e.g., `1vCPU`, `2GB` RAM):

1. **Backend Task (`ai-assistant-backend-task`)**:
   - Container Image: ECR URI for Backend
   - Port Mapping: `8000`
   - Environment Variables: Reference S3 Bucket name.
   - Secrets: Reference `openai_api_key` ARN from Secrets Manager.
2. **Frontend Task (`ai-assistant-frontend-task`)**:
   - Container Image: ECR URI for Frontend
   - Port Mapping: `3000`
   - Environment Variables: `NEXT_PUBLIC_API_URL` matching the ALB DNS with `/api` base.

Finally, create two **ECS Services** in the cluster linked to these task definitions and the respective Load Balancer target groups.

## 7. GitHub Actions Setup

Go to your repository settings on GitHub under **Secrets and variables > Actions**:
Add:
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

Push your code to `main` and watch the Actions tab deploy the infrastructure!
