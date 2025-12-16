from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .db import get_db
from .routes.auth import router as auth_router
from .routes.incidents import router as incidents_router

app = FastAPI(title="Incident Triage Dashboard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # ok for demo; tighten later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    db = get_db()
    await db.incidents.create_index("status")


app.include_router(auth_router)
app.include_router(incidents_router)


@app.get("/health")
async def health():
    return {"ok": True}

