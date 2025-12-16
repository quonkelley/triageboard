from datetime import datetime
from pydantic import BaseModel, Field
from typing import Literal

IncidentStatus = Literal["open", "in_progress", "resolved"]


class IncidentCreate(BaseModel):
    title: str = Field(min_length=3, max_length=120)
    severity: int = Field(ge=1, le=5)


class IncidentOut(BaseModel):
    id: str
    title: str
    severity: int
    status: IncidentStatus
    created_at: datetime


class IncidentPatch(BaseModel):
    status: IncidentStatus

