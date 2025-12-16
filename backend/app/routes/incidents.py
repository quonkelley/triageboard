from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from bson import ObjectId
from ..db import get_db
from ..schemas.incidents import IncidentCreate, IncidentOut, IncidentPatch
from ..core.security import decode_token

router = APIRouter(prefix="/incidents", tags=["incidents"])
bearer = HTTPBearer()


def _require_user(creds: HTTPAuthorizationCredentials = Depends(bearer)) -> str:
    return decode_token(creds.credentials)


@router.post("", response_model=IncidentOut, status_code=201)
async def create_incident(body: IncidentCreate, user: str = Depends(_require_user)):
    db = get_db()
    doc = {
        "title": body.title,
        "severity": body.severity,
        "status": "open",
        "created_at": datetime.now(timezone.utc),
    }
    res = await db.incidents.insert_one(doc)
    return IncidentOut(id=str(res.inserted_id), **doc)


@router.get("", response_model=list[IncidentOut])
async def list_incidents(
    user: str = Depends(_require_user), status_filter: str | None = None
):
    db = get_db()
    query = {"status": status_filter} if status_filter else {}
    cursor = db.incidents.find(query).sort("created_at", -1).limit(200)
    out: list[IncidentOut] = []
    async for doc in cursor:
        out.append(
            IncidentOut(
                id=str(doc["_id"]),
                title=doc["title"],
                severity=doc["severity"],
                status=doc["status"],
                created_at=doc["created_at"],
            )
        )
    return out


@router.patch("/{incident_id}", response_model=IncidentOut)
async def patch_incident(
    incident_id: str, body: IncidentPatch, user: str = Depends(_require_user)
):
    db = get_db()
    if not ObjectId.is_valid(incident_id):
        raise HTTPException(status_code=400, detail="Invalid id")
    _id = ObjectId(incident_id)
    doc = await db.incidents.find_one({"_id": _id})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    await db.incidents.update_one({"_id": _id}, {"$set": {"status": body.status}})
    doc["status"] = body.status
    return IncidentOut(
        id=str(doc["_id"]),
        title=doc["title"],
        severity=doc["severity"],
        status=doc["status"],
        created_at=doc["created_at"],
    )

