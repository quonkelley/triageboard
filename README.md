# Incident Triage Dashboard

A vertical slice implementation of an incident management system built with the FARM stack (FastAPI, React, MongoDB).

## Problem Solved

This dashboard enables teams to quickly triage incidents:
- **Create** incidents with title and severity (1-5)
- **View** all incidents in a sortable list
- **Update** incident status (open → in_progress → resolved)
- **Filter** by status to focus on what matters

## Why FARM Stack?

| Component | Choice | Rationale |
|-----------|--------|-----------|
| **FastAPI** | Backend API | Async by default, automatic OpenAPI docs, Pydantic validation |
| **React** | Frontend UI | Component-based, excellent DX, wide ecosystem |
| **MongoDB** | Database | Flexible schema for incident data, easy to scale |
| **Docker** | Dev environment | One command to run everything, consistent across machines |

## Quick Start

```bash
# 1. Clone and navigate
cd triageboard

# 2. Create environment file
cp .env.example .env
# Or create .env with:
# MONGO_URI=mongodb://mongo:27017
# MONGO_DB=incident_triage
# JWT_SECRET=dev_secret_change_me
# JWT_EXPIRE_MINUTES=240
# VITE_API_BASE_URL=http://localhost:8000

# 3. Start all services
docker-compose up --build

# 4. Open the app
# Frontend: http://localhost:5173
# Backend API docs: http://localhost:8000/docs
```

## Demo Users

| Email | Password |
|-------|----------|
| analyst@demo.com | password123 |
| oncall@demo.com | password123 |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Get JWT token |
| GET | `/incidents` | List all incidents |
| POST | `/incidents` | Create incident |
| PATCH | `/incidents/{id}` | Update incident status |
| GET | `/health` | Health check |

## Project Structure

```
triageboard/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app entry
│   │   ├── db.py             # Motor MongoDB client
│   │   ├── core/
│   │   │   ├── config.py     # Pydantic settings
│   │   │   └── security.py   # JWT + password hashing
│   │   ├── routes/
│   │   │   ├── auth.py       # Login endpoint
│   │   │   └── incidents.py  # CRUD endpoints
│   │   ├── schemas/          # Pydantic models
│   │   └── tests/            # Pytest tests
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/              # API client layer
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Route pages
│   │   └── App.tsx           # Router setup
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Time Tradeoffs

This was built as a **1-day vertical slice**. Intentional cuts:

| Kept | Cut |
|------|-----|
| JWT auth | Refresh tokens, password reset |
| Hardcoded demo users | User registration, DB-stored users |
| Basic validation | Comprehensive error handling |
| Status updates | Assignment, tags, comments |
| Simple table UI | Pagination, sorting, search |
| One happy-path test | Full test coverage |

## Manual Smoke Test

1. Open http://localhost:5173
2. Login with `oncall@demo.com` / `password123`
3. Click "+ New Incident"
4. Create: "API latency spike", severity 3
5. Verify it appears in the list
6. Change status to "in_progress" using dropdown
7. Change status to "resolved"
8. Filter by status "resolved" - should show only resolved incidents
9. Logout and verify redirect to login

## What's Next?

With more time, I would add:

1. **Role-based access control** - Admin vs. analyst permissions
2. **Audit log** - Track who changed what and when
3. **Pagination** - Handle large incident lists
4. **Real-time updates** - WebSocket for live incident changes
5. **Assignment** - Assign incidents to team members
6. **Comments** - Discussion threads on incidents
7. **Tags/Labels** - Categorize incidents
8. **Better error UX** - Toast notifications, retry logic
9. **Full test suite** - Unit, integration, E2E tests
10. **CI/CD pipeline** - Automated testing and deployment

## Tech Stack Details

- **Python 3.12** + FastAPI 0.115 + Motor 3.6
- **Node 20** + React 18 + Vite 5 + TypeScript
- **MongoDB 7**
- **Docker Compose** for orchestration

---

Built as a portfolio demonstration of FARM stack proficiency under time constraints.

