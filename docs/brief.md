# 📘 Project Brief (1-Day Build)

## Incident Triage Dashboard — FARM Stack

### Objective (24-hour constraint)

Deliver a **working vertical slice** of an Incident Triage Dashboard that proves:

* Real-world FARM stack usage
* Clean architecture and tradeoff decisions
* Ability to ship under time pressure without chaos

This is **not** a full product—it’s a *credible foundation*.

---

## ⏱ Timebox Reality

* **Total duration:** 1 working day (~6–8 hours build time)
* **Goal:** One happy path, minimal edge cases
* **Definition of Done:** App runs locally via `docker-compose` and supports the core incident flow

---

## 🎯 Scope (Aggressively Trimmed, Intentionally Chosen)

### MUST HAVE (Only these)

#### Authentication

* Hardcoded demo users OR simple login (email + password)
* JWT auth (no refresh tokens, no password reset)

#### Incident Management (Core Slice)

* Create incident
* View list of incidents
* Update incident status

**Incident fields**

* `title`
* `severity` (1–5)
* `status` (`open`, `in_progress`, `resolved`)
* `created_at`

> No assignment logic. No tags. No comments. Those live in “future work.”

---

### NICE-TO-HAVE (Only if time permits)

* Filter by status
* Basic pagination
* Seed script

---

## 🧠 Design Principle (Very Important)

> **Depth over breadth.**
> One workflow done cleanly beats five half-built features.

---

## 🏗 Architecture (Simplified but Real)

### Backend (FastAPI)

* Async FastAPI app
* Endpoints:

  * `POST /auth/login`
  * `POST /incidents`
  * `GET /incidents`
  * `PATCH /incidents/{id}`
* Pydantic schemas
* MongoDB via Motor
* OpenAPI auto-docs

### Database (MongoDB)

* Collection: `incidents`
* Index on `status`
* ISO timestamps

### Frontend (React)

* Pages:

  * Login
  * Incident List
  * Create Incident
* Basic table + form
* API client abstraction
* Auth-protected routes

---

## 🧪 Testing (Minimal but Intentional)

* 1 backend test for incident creation
* OR manual test plan documented in README

> For a 1-day build, **documented testing strategy > full test suite**.

---

## 🐳 Dev Experience

* `docker-compose up` spins up:

  * FastAPI backend
  * MongoDB
  * React frontend
* `.env.example` included

---

## 📂 Repo Structure (Lean)

```
farm-incident-triage/
  backend/
    app/
      main.py
      routes/
      schemas/
      db.py
  frontend/
    src/
      pages/
      api/
      components/
  docker-compose.yml
  README.md
```

---

## 📄 README Must Answer (Hiring Manager Filter)

1. What problem does this solve?
2. Why FARM stack?
3. What tradeoffs were made due to time?
4. What would you build next with more time?

If those are answered clearly, **you win**.

---

## 🗓 1-Day Execution Plan

**Hour 1**

* Repo setup
* docker-compose skeleton
* FastAPI hello world + Mongo connection

**Hour 2–3**

* Incident model + CRUD endpoints
* Pydantic schemas
* Seed data

**Hour 4–5**

* React pages
* API wiring
* Incident list + create form

**Hour 6**

* Polish + README
* Smoke testing
* Commit like a professional, not a raccoon

---

## 🧠 Strategic Framing (Use This in Interviews)

> “This was intentionally scoped as a one-day vertical slice to demonstrate architectural decisions, async FastAPI usage, MongoDB modeling, and a realistic React frontend—all runnable via Docker.”
