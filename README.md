# AI Tutor Bot

AI Tutor Bot is a document-grounded study assistant built with a `FastAPI` backend and a `Next.js` frontend.

It lets a user:

- sign up and log in
- upload `PDF`, `TXT`, `DOCX`, and Markdown files
- chunk and index uploaded content
- ask questions grounded in uploaded documents
- get answers with citations
- generate summaries, quizzes, and flashcards from the indexed material

## Tech Stack

- Frontend: `Next.js`, `TypeScript`, `Tailwind CSS`
- Backend: `FastAPI`, `SQLAlchemy`, `Pydantic`
- Database: `SQLite`
- Retrieval: `FAISS`
- LLM + embeddings: `Gemini API`

## How It Works

1. A user uploads a document from the frontend.
2. The backend stores the file and extracts its text.
3. The text is cleaned and split into chunks.
4. Each chunk is embedded and stored in a local FAISS index.
5. When the user asks a question, the backend retrieves the most relevant chunks.
6. The retrieved context is sent to the model to generate a grounded answer with citations.

## Features

- JWT-based authentication
- Document upload and indexing
- Chunk preview and document explorer
- Retrieval-augmented chat
- Citation-based answers
- Summaries
- Quiz generation
- Flashcard generation
- Health and stats endpoints
- Reindex support

## Project Structure

```text
AI_Tutor_Bot/
|-- backend/
|   |-- app/
|   |   |-- api/
|   |   |-- core/
|   |   |-- db/
|   |   |-- models/
|   |   |-- providers/
|   |   |-- rag/
|   |   |-- schemas/
|   |   |-- services/
|   |   `-- utils/
|   |-- data/
|   |-- tests/
|   |-- requirements.txt
|   `-- .env.example
|-- frontend/
|   |-- src/
|   |   |-- app/
|   |   |-- components/
|   |   |-- hooks/
|   |   |-- lib/
|   |   `-- types/
|   |-- package.json
|   `-- .env.example
`-- README.md
```

## Local Setup

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Set the backend environment variables in `backend/.env`:

```env
APP_NAME=AI Tutor Bot API
API_PREFIX=/api
SECRET_KEY=change-me-to-a-long-random-string
ACCESS_TOKEN_EXPIRE_MINUTES=1440
DATABASE_URL=sqlite:///./app.db
DATA_DIR=./data
UPLOAD_DIR=./data/uploads
INDEX_DIR=./data/indexes
GEMINI_API_KEY=your_gemini_api_key
GEMINI_CHAT_MODEL=gemini-2.5-flash
GEMINI_EMBED_MODEL=gemini-embedding-001
CHUNK_SIZE=900
CHUNK_OVERLAP=180
RETRIEVAL_TOP_K=6
MAX_CONTEXT_CHUNKS=5
ENABLE_LOCAL_EMBEDDING_FALLBACK=false
```

Run the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

### Frontend

```bash
cd frontend
npm install
copy .env.example .env.local
```

Set the frontend environment variable in `frontend/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api
```

Run the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

## API Routes

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Documents

- `POST /api/documents/upload`
- `GET /api/documents`
- `GET /api/documents/{id}`
- `DELETE /api/documents/{id}`
- `POST /api/documents/{id}/reindex`

### Conversations

- `POST /api/conversations`
- `GET /api/conversations`
- `GET /api/conversations/{id}`
- `POST /api/conversations/{id}/ask`

### Tutor Tools

- `POST /api/tutor/explain`
- `POST /api/tutor/summarize`
- `POST /api/tutor/quiz`
- `POST /api/tutor/flashcards`

### Maintenance

- `GET /api/health`
- `GET /api/stats`
- `POST /api/admin/reindex-all`

## Running Tests

From the `backend` directory:

```bash
pytest
```

## Notes

- The current setup uses local storage for uploads, SQLite, and FAISS indexes.
- A valid `Gemini API` key is required for embeddings and answer generation.
- Free-tier Gemini quotas can block generation even when retrieval succeeds.
