# AI Resume Analyzer

Full-stack resume–JD match analyzer powered by the **Claude API**, built with **FastAPI**, **React**, **MongoDB**, and deployable on **AWS**.

## Stack

| Layer | Tech |
|-------|------|
| Backend | Python 3.11, FastAPI, Uvicorn |
| AI | Anthropic Claude (claude-sonnet-4-6) |
| Database | MongoDB (async via Motor) |
| Frontend | React 18, Vite, React Router |
| Deployment | Docker, AWS EC2 / ECS |

## Features

- Upload resume as **PDF, DOCX, or TXT**
- Paste job description → get AI-powered **match score (0–100)**
- Detailed breakdown: strengths, gaps, suggestions, keyword match/miss
- All analyses persisted to **MongoDB** with history view
- Production-grade: structured logging, error handling, secrets via env

---

## Local Development

### 1. Clone & configure

```bash
git clone <repo-url>
cd ai-resume-analyzer
cp backend/.env.example backend/.env
# Fill in ANTHROPIC_API_KEY and MONGODB_URI in backend/.env
```

### 2. Option A — Docker Compose (recommended)

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173  
- Backend API: http://localhost:8000  
- Docs: http://localhost:8000/docs

### 3. Option B — Manual

**Backend:**
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/analysis/` | Upload resume + JD, get analysis |
| `GET` | `/api/v1/analysis/history` | Paginated history |
| `GET` | `/api/v1/analysis/{id}` | Get specific analysis |
| `DELETE` | `/api/v1/analysis/{id}` | Delete analysis |
| `GET` | `/health` | Service health check |

Full interactive docs at `/docs` (Swagger UI).

---

## AWS Deployment

### EC2 (simple)

```bash
# On EC2 instance (Ubuntu 22.04)
sudo apt update && sudo apt install -y docker.io docker-compose
git clone <repo-url> && cd ai-resume-analyzer

# Set env vars via AWS Secrets Manager or .env
docker-compose -f docker-compose.yml up -d --build
```

### Secrets Management

Use **AWS Secrets Manager** or **Parameter Store** for production:

```bash
# Store secret
aws secretsmanager create-secret \
  --name "resume-analyzer/anthropic-key" \
  --secret-string "sk-ant-..."

# Retrieve at runtime (in app startup or via ECS task definition)
```

Never commit `.env` files. Use `.env.example` as the template.

---

## Project Structure

```
ai-resume-analyzer/
├── backend/
│   ├── app/
│   │   ├── api/routes/       # FastAPI route handlers
│   │   ├── core/             # Config, logging
│   │   ├── db/               # MongoDB client + repository
│   │   ├── models/           # Pydantic DB models
│   │   ├── schemas/          # Request/response schemas
│   │   ├── services/         # AI analysis + file parsing
│   │   └── main.py           # App entry point
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   └── src/
│       ├── pages/            # Upload, Result, History
│       ├── components/       # ScoreRing, KeywordBadge
│       └── utils/            # Axios API client
├── docker-compose.yml
└── README.md
```
