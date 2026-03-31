# Agentic Submission Studio

A full-stack app for turning raw project notes into a polished submission packet with:

- a structured intake form
- backend-generated written sections
- submission readiness scoring
- a Loom speaking outline
- local draft persistence

## Run locally

```bash
npm start
```

Then open `http://localhost:3000`.

## Structure

- `frontend/public` contains the browser UI
- `backend/server.js` contains the API server
- `backend/data/projects.json` stores saved drafts

## Stack

- Node.js HTTP server
- Vanilla HTML, CSS, and JavaScript frontend
- Local JSON persistence in `backend/data/projects.json`

## API

- `GET /api/health`
- `POST /api/generate`
- `POST /api/projects`
- `GET /api/projects`
- `GET /api/projects/:id`
